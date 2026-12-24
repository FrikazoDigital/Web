/* =========================================================
   FRIKAZO DIGITAL - MODULO SMART GAMES
   Archivo: smartgames.js
   ========================================================= */

(() => {
    "use strict";

    const CONFIG = window.CATALOGO_CONFIG || {};
    const PAGE_SIZE = Number(CONFIG.SMART_GAMES_PAGE_SIZE) || 18;
    const JSON_URL = CONFIG.SMART_GAMES_JSON_URL || "SmartGames.json";
    const CATEGORY_ORDER = ["Bronce", "Plata", "Oro", "Diamante"];

    const el = {
        movieMode: document.getElementById("showMoviesMode"),
        smartMode: document.getElementById("showSmartGamesMode"),
        movieBanner: document.getElementById("movieBanner"),
        banner: document.getElementById("smartGamesBanner"),
        bannerTrack: document.getElementById("smartGamesBannerTrack"),
        section: document.getElementById("smartGamesSection"),
        hero: document.querySelector(".hero"),
        filters: document.querySelector(".filters-section"),
        catalog: document.querySelector(".catalog-section"),
        upcoming: document.getElementById("proximamenteSection"),
        random: document.getElementById("randomMoviesSection"),
        collection: document.getElementById("myCollectionSection"),
        cart: document.getElementById("cartSection"),
        search: document.getElementById("smartGamesSearch"),
		searchPanel: document.querySelector(".sg-search-panel"),
		cartButton: document.getElementById("smartGamesCartButton"),
        clearSearch: document.getElementById("clearSmartGamesSearch"),
        searchInfo: document.getElementById("smartGamesSearchInfo"),
		searchHeading: document.getElementById("smartGamesSearchHeading"),
		resultsTitle: document.getElementById("smartGamesResultsTitle"),
		resultsInfo: document.getElementById("smartGamesResultsInfo"),
		currentPageInfo: document.getElementById("smartGamesCurrentPageInfo"),
		searchResults: document.getElementById("smartGamesSearchResults"),
        mainView: document.getElementById("smartGamesMainView"),
        platformGrid: document.getElementById("smartGamesPlatformGrid"),
		platformPagination: document.getElementById("smartGamesPlatformPagination"),
        platformView: document.getElementById("smartGamesPlatformView"),
		
		// Modal de detalle de emulador o instalador
		platformDetail: document.getElementById("smartGamesPlatformDetail"),
		platformDetailOverlay: document.getElementById("smartGamesPlatformDetailOverlay"),
		platformDetailClose: document.getElementById("smartGamesPlatformDetailClose"),
		platformDetailPoster: document.getElementById("smartGamesPlatformDetailPoster"),
		platformDetailCategory: document.getElementById("smartGamesPlatformDetailCategory"),
		platformDetailTitle: document.getElementById("smartGamesPlatformDetailTitle"),
		platformDetailFields: document.getElementById("smartGamesPlatformDetailFields"),
		platformDetailObservations: document.getElementById("smartGamesPlatformDetailObservations"),
		platformDetailAdd: document.getElementById("smartGamesPlatformDetailAdd"),
		viewCollection: document.getElementById("smartGamesViewCollection"),
		platformDetailFeedback: document.getElementById("smartGamesPlatformDetailFeedback"),

		// Modal de colección de juegos
		collectionDetail: document.getElementById("smartGamesCollectionDetail"),
		collectionDetailOverlay: document.getElementById("smartGamesCollectionDetailOverlay"),
		collectionDetailClose: document.getElementById("smartGamesCollectionDetailClose"),
		collectionDetailTitle: document.getElementById("smartGamesCollectionDetailTitle"),
		collectionDetailGrid: document.getElementById("smartGamesCollectionDetailGrid"),
		collectionDetailPagination: document.getElementById("smartGamesCollectionDetailPagination"),

        platformTitle: document.getElementById("smartGamesPlatformTitle"),
        platformDescription: document.getElementById("smartGamesPlatformDescription"),
        platformPoster: document.getElementById("smartGamesPlatformPoster"),
        platformObservations: document.getElementById("smartGamesPlatformObservations"),
        platformAdd: document.getElementById("smartGamesPlatformAdd"),
        back: document.getElementById("backToSmartGames"),
        notice: document.getElementById("smartGamesCollectionNotice"),
        gamesGrid: document.getElementById("smartGamesGamesGrid"),
        pagination: document.getElementById("smartGamesPagination"),
        loading: document.getElementById("smartGamesLoading"),
        error: document.getElementById("smartGamesError"),
        empty: document.getElementById("smartGamesEmpty"),
        detail: document.getElementById("smartGameDetail"),
        detailOverlay: document.getElementById("smartGameDetailOverlay"),
        detailClose: document.getElementById("smartGameDetailClose"),
        detailPoster: document.getElementById("smartGameDetailPoster"),
        detailTitle: document.getElementById("smartGameDetailTitle"),
        detailFields: document.getElementById("smartGameDetailFields"),
        detailCategory: document.getElementById("smartGameDetailCategory"),
        detailPurchase: document.getElementById("smartGameDetailPurchase"),
        detailAdd: document.getElementById("smartGameDetailAdd"),
        detailEmulator: document.getElementById("smartGameDetailEmulator"),
        detailTrailer: document.getElementById("smartGameDetailTrailer"),
        detailFeedback: document.getElementById("smartGameDetailFeedback"),
        cartButton: document.getElementById("smartGamesCartButton"),
        searchPagination: document.getElementById("smartGamesSearchPagination")
    };

    let allRecords = [];
    let platforms = [];
    let currentPlatform = null;
    let currentPage = 1;
    let searchPage = 1;
	let platformPage = 1;
    let isActive = false;
    let pausedForCart = false;
    let currentDetailRecord = null;
    let bannerGames = [];
	let openedFromCart = false;
    let movieBannerWasHidden = true;
    let movieViewSnapshot = null;
    let globalSearchResults = [];
	
	// =====================================================
	// CONTROL DEL HISTORIAL - SMART GAMES
	// =====================================================

	let smartGamesHistory = [];
	
	function registerSmartGamesHistory(view) {

		smartGamesHistory.push(view);

		history.pushState(
			{
				...(history.state || {}),
				frikazoSmartGames: view
			},
			""
		);

	}
	
    function normalize(value) {
        return String(value ?? "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .replace(/[^a-z0-9]/g, "");
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, c => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
        }[c]));
    }

    function numberValue(value) {
        const raw = String(value ?? "").trim();
        if (!raw) return null;
        const n = Number(raw.replace(/,/g, ""));
        return Number.isFinite(n) && n >= 0 ? n : null;
    }

    function formatSize(value) {
        const n = numberValue(value);
        if (n === null) return "Tamaño No Disponible";
        return n >= 1024 ? `${(n / 1024).toFixed(2)} GB` : `${Math.round(n)} MB`;
    }

    function formatPrice(value) {
        if (value === null || value === undefined || String(value).trim() === "") return "Precio por Configurar";
        const n = Number(value);
        if (!Number.isFinite(n) || n < 0) return "Precio por Configurar";
        return "$" + n.toLocaleString("es-CO", { maximumFractionDigits: 0 });
    }

    function priceFor(category) {
        const key = "SMART_GAMES_PRICE_" + String(category || "").toUpperCase();
        const raw = CONFIG[key];
        if (raw === null || raw === undefined || String(raw).trim() === "") return null;
        const value = Number(raw);
        return Number.isFinite(value) && value >= 0 ? value : null;
    }

    function getPoster(record, isPlatform = false) {
        if (!window.CATALOGO_DRIVE) return null;
        return window.CATALOGO_DRIVE.findSmartGamePoster(
            isPlatform ? "platform" : "game",
            isPlatform ? record.Abreviatura : platformKey(record.Abreviatura),
            record.Titulo
        );
    }

    function platformKey(abbreviation) {
        const key = normalize(abbreviation);
        return ["gb", "gbc"].includes(key) ? "gba" : key;
    }

    function gamesForPlatform(platform) {
        const target = platformKey(platform.Abreviatura);
        return allRecords.filter(record => {
            if (record.Tipo !== "Juego") return false;
            return platformKey(record.Abreviatura) === target;
        });
    }

    function getPlatformForGame(game) {
        const key = platformKey(game.Abreviatura);
        return platforms.find(platform => platformKey(platform.Abreviatura) === key) || null;
    }

    function getGameCount(platform) {
        return gamesForPlatform(platform).length;
    }

    function showError(message) {
        el.loading.hidden = true;
        el.error.textContent = message;
        el.error.hidden = false;
    }

    function createPoster(url, alt, className = "sg-poster") {
        const holder = document.createElement("div");
        holder.className = className;
        if (url) {
            const img = document.createElement("img");
            img.src = url;
            img.alt = alt;
            img.loading = "lazy";
            img.onerror = () => {
                img.remove();
                holder.classList.add("is-placeholder");
                holder.textContent = "馃幃";
            };
            holder.appendChild(img);
        } else {
            holder.classList.add("is-placeholder");
            holder.textContent = "馃幃";
        }
        return holder;
    }

    function setMode(active) {
        const wasActive = isActive;
        isActive = active;
        el.movieMode.classList.toggle("active", !active);
        el.smartMode.classList.toggle("active", active);
        el.movieMode.setAttribute("aria-pressed", String(!active));
        el.smartMode.setAttribute("aria-pressed", String(active));

        el.section.hidden = !active;
        el.banner.hidden = !active || !bannerGames.length;
        if (active) {
			const returningToCart = el.cart && !el.cart.hidden;

			if (!wasActive) {
                movieBannerWasHidden = el.movieBanner.hidden;
                movieViewSnapshot = {
                    hero: el.hero?.hidden ?? false,
                    filters: el.filters?.hidden ?? false,
                    catalog: el.catalog?.hidden ?? false,
                    upcoming: el.upcoming?.hidden ?? true,
                    random: el.random?.hidden ?? true,
                    collection: el.collection?.hidden ?? true,
                    cart: el.cart?.hidden ?? true
                };
            }
			el.mainView.hidden = false;
			el.searchPanel.hidden = false;
			el.cartButton.hidden = false;
			pausedForCart = returningToCart;
			el.section.hidden = returningToCart;
            el.movieBanner.hidden = true;
            if (el.hero) el.hero.hidden = true;
            if (el.filters) el.filters.hidden = true;
            if (el.catalog) el.catalog.hidden = true;
            if (el.upcoming) el.upcoming.hidden = true;
            if (el.random) el.random.hidden = true;
            if (el.collection) el.collection.hidden = true;
            if (el.cart) el.cart.hidden = !returningToCart;
        } else if (wasActive) {
            el.movieBanner.hidden = movieBannerWasHidden;
            if (movieViewSnapshot) {
                if (el.hero) el.hero.hidden = movieViewSnapshot.hero;
                if (el.filters) el.filters.hidden = movieViewSnapshot.filters;
                if (el.catalog) el.catalog.hidden = movieViewSnapshot.catalog;
                if (el.upcoming) el.upcoming.hidden = movieViewSnapshot.upcoming;
                if (el.random) el.random.hidden = movieViewSnapshot.random;
                if (el.collection) el.collection.hidden = movieViewSnapshot.collection;
                if (el.cart) el.cart.hidden = movieViewSnapshot.cart;
            }
        }
    }

    function createPlatformCard(platform) {
		const card = document.createElement("article");
		card.className = "sg-platform-card";

		const poster = createPoster(getPoster(platform, true), platform.Titulo);

		const info = document.createElement("div");
		info.className = "sg-card-info";

		const title = document.createElement("h4");
		title.textContent = platform.Titulo;

		const meta = document.createElement("p");
		const type = document.createElement("span");
		type.textContent = platform.Tipo;

		const separator = document.createTextNode(" · ");

		const category = document.createElement("span");
		category.textContent = platform.Categoria;
		category.className = `sg-category-badge sg-category-${normalize(platform.Categoria)}`;

		meta.append(type, separator, category);

		info.append(title, meta);
		card.append(poster, info);

		return card;
	}
	
	function createCollectionGameCard(game) {
		const card = document.createElement("article");
		card.className = "sg-platform-card sg-collection-game-card";

		const poster = createPoster(getPoster(game), game.Titulo);

		const info = document.createElement("div");
		info.className = "sg-card-info";

		const title = document.createElement("h4");
		title.textContent = game.Titulo;

		info.append(title);
		card.append(poster, info);

		card.dataset.code = game.Codigo;

		return card;
	}
	
	function renderCollectionGames(games, page = 1) {
		const totalPages = Math.ceil(games.length / PAGE_SIZE);
		const start = (page - 1) * PAGE_SIZE;
		const pageGames = games.slice(start, start + PAGE_SIZE);

		el.collectionDetailGrid.innerHTML = "";

		pageGames.forEach(game => {
			el.collectionDetailGrid.appendChild(createCollectionGameCard(game));
		});

		renderPagination(
			totalPages,
			page,
			nextPage => {
				renderCollectionGames(games, nextPage);

				// Desplazarse al comienzo del título de la colección.
				el.collectionDetailTitle.scrollIntoView({
					behavior: "smooth",
					block: "start"
				});
			},
			el.collectionDetailPagination
		);
	}
	
	function openCollectionDetail() {
		if (!currentPlatform) return;

		const games = gamesForPlatform(currentPlatform);

		el.collectionDetailTitle.innerHTML = `Colección de Juegos
			<span class="sg-collection-platform-name">${escapeHTML(currentPlatform.Titulo)}</span>`;

		renderCollectionGames(games, 1);

		el.collectionDetail.classList.add("open");
		el.collectionDetail.setAttribute("aria-hidden", "false");
		registerSmartGamesHistory("collection");
	}

    function renderPlatforms() {

		el.platformGrid.innerHTML = "";

		const totalResults = platforms.length;
		const totalPages = Math.max(1, Math.ceil(totalResults / PAGE_SIZE));
		const start = (platformPage - 1) * PAGE_SIZE;

		// Mostrar encabezado del catálogo de plataformas.
		el.searchHeading.hidden = false;

		el.resultsTitle.textContent = "Resultados en el Catálogo";

		el.resultsInfo.textContent = totalResults === 1
			? "1 resultado encontrado"
			: totalResults + " resultados encontrados";

		el.currentPageInfo.textContent =
			"Página " + platformPage + " de " + totalPages;

		// Mostrar plataformas de la página actual.
		platforms.slice(start, start + PAGE_SIZE).forEach(platform => {
			el.platformGrid.appendChild(createPlatformCard(platform));
		});

		renderPagination(totalPages, platformPage, page => {
			platformPage = page;
			renderPlatforms();
		}, el.platformPagination);

		el.empty.hidden = platforms.length > 0;

	}

    function addCollectionToCart(platform) {
        const price = priceFor(platform.Categoria);
        if (price === null) {
            alert(`Configura SMART_GAMES_PRICE_${String(platform.Categoria).toUpperCase()} en config.js antes de agregar esta Coleccion.`);
            return;
        }
        const item = {
            key: `smartgame:collection:${platformKey(platform.Abreviatura)}`,
            type: "smartgame",
            productType: "collection",
            title: `Coleccion Completa ${platform.Titulo}`,
            platform: platform.Titulo,
            abbreviation: platform.Abreviatura,
            category: platform.Categoria,
            sizeMB: numberValue(platform["Tamaño (MB)"]),
            price,
            posterUrl: getPoster(platform, true),
			totalGames: getGameCount(platform),
            code: platform.Codigo
        };
        if (!window.FRIKAZO_CART?.addItem) {
            alert("No fue posible conectar Smart Games con el Carrito.");
            return;
        }
        return window.FRIKAZO_CART.addItem(item);
    }

    function addGameToCart(game) {
        if (normalize(game.Categoria) === "bronce") return;
        const price = priceFor(game.Categoria);
        if (price === null) {
            alert(`Configura SMART_GAMES_PRICE_${String(game.Categoria).toUpperCase()} en config.js antes de agregar este Videojuego.`);
            return;
        }
        const platform = getPlatformForGame(game);
        const item = {
            key: `smartgame:game:${String(game.Codigo || normalize(game.Titulo))}`,
            type: "smartgame",
            productType: "individual",
            title: game.Titulo,
            platform: platform?.Titulo || game.Consola || game.Abreviatura,
            abbreviation: game.Abreviatura,
            category: game.Categoria,
            sizeMB: numberValue(game["Tamaño (MB)"]),
            price,
            posterUrl: getPoster(game, false),
            code: game.Codigo
        };
        if (!window.FRIKAZO_CART?.addItem) {
            alert("No fue posible conectar Smart Games con el Carrito.");
            return;
        }
        return window.FRIKAZO_CART.addItem(item);
    }

    function createGameCard(game, fromSearch = false) {
		const card = document.createElement("article");
		card.className = fromSearch
			? "sg-platform-card sg-search-game-card"
			: "sg-game-card";

		const poster = createPoster(getPoster(game, false), game.Titulo);

		const info = document.createElement("div");
		info.className = "sg-card-info";

		const title = document.createElement("h4");
		title.textContent = game.Titulo;

		if (fromSearch) {
			const meta = document.createElement("p");

			const abbreviation = document.createElement("span");
			abbreviation.textContent = game.Abreviatura || "";

			const separator = document.createTextNode(" · ");

			const category = document.createElement("span");
			category.textContent = game.Categoria || "";
			category.className = `sg-category-badge sg-category-${normalize(game.Categoria)}`;

			meta.append(abbreviation, separator, category);

			info.append(title, meta);
			card.append(poster, info);

			card.addEventListener("click", () => {
				openGameDetails(game);
			});

			return card;
		}

		const english = document.createElement("p");
		english.className = "sg-english-title";
		english.textContent = game["Titulo Ingles"] || "";
		english.hidden = !game["Titulo Ingles"];

		const meta = document.createElement("p");
		meta.textContent = `${game.Consola || game.Abreviatura} · ${game.Categoria}`;

		const size = document.createElement("p");
		size.textContent = formatSize(game["Tamaño (MB)"]);

		const actions = document.createElement("div");
		actions.className = "sg-card-actions";

		const open = document.createElement("button");
		open.type = "button";
		open.className = "sg-secondary-button";
		open.textContent = "Ver Detalles";
		open.addEventListener("click", () => {
			openGameDetails(game);
		});

		actions.appendChild(open);

		if (normalize(game.Categoria) === "bronce") {
			const note = document.createElement("span");
			note.className = "sg-included-label";
			note.textContent = "Incluido en la Coleccion Completa";
			actions.appendChild(note);
		} else {
			const add = document.createElement("button");
			add.type = "button";
			add.className = "sg-primary-button";
			add.textContent = "🛒 Agregar al Carrito";
			add.addEventListener("click", () => addGameToCart(game));
			actions.appendChild(add);
		}

		info.append(title, english, meta, size, actions);
		card.append(poster, info);

		return card;
	}

    function renderPage(items, target, page, onPageChange, fromSearch = false) {
        target.innerHTML = "";
        const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
        const safePage = Math.min(Math.max(1, page), totalPages);
        const start = (safePage - 1) * PAGE_SIZE;
        items.slice(start, start + PAGE_SIZE).forEach(game => target.appendChild(createGameCard(game, fromSearch)));
        renderPagination(totalPages, safePage, onPageChange);
        return safePage;
    }

    function renderPagination(totalPages, page, callback, target = el.pagination) {
		target.innerHTML = "";
		if (totalPages <= 1) return;

		const addButton = (label, targetPage, disabled = false, active = false) => {
			const button = document.createElement("button");
			button.type = "button";
			button.textContent = label;
			button.disabled = disabled;
			button.classList.toggle("active", active);
			button.addEventListener("click", () => callback(targetPage));
			target.appendChild(button);
		};

		addButton("‹", page - 1, page === 1);

		for (let p = 1; p <= totalPages; p++) {
			if (totalPages > 7 && Math.abs(p - page) > 2 && p !== 1 && p !== totalPages) continue;
			addButton(String(p), p, false, p === page);
		}

		addButton("›", page + 1, page === totalPages);
	}

    function renderSearchPagination(totalPages, page) {
        el.searchPagination.innerHTML = "";
        el.searchPagination.hidden = totalPages <= 1;
        if (totalPages <= 1) return;
        const addButton = (label, target, disabled = false, active = false) => {
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = label;
            button.disabled = disabled;
            button.classList.toggle("active", active);
            button.addEventListener("click", () => {
                searchPage = target;
                renderGlobalSearchPage(true);
            });
            el.searchPagination.appendChild(button);
        };
        addButton("‹", page - 1, page === 1);
        for (let p = 1; p <= totalPages; p++) {
            if (totalPages > 7 && Math.abs(p - page) > 2 && p !== 1 && p !== totalPages) continue;
            addButton(String(p), p, false, p === page);
        }
        addButton("›", page + 1, page === totalPages);
    }
	
	// =====================================================
	// DESPLAZAR HASTA LOS RESULTADOS DE BÚSQUEDA
	// =====================================================

	function focusGlobalSearchResults() {

		// No hacer nada si el buscador está vacío.
		if (!el.search.value.trim()) return;

		// Desplazarse hasta los resultados.
		el.searchResults.scrollIntoView({
			behavior: "smooth",
			block: "start"
		});

	}
	
    function renderGlobalSearchPage(shouldFocus = false) {

		el.searchResults.innerHTML = "";

		const totalResults = globalSearchResults.length;
		const totalPages = Math.max(1, Math.ceil(totalResults / PAGE_SIZE));
		const start = (searchPage - 1) * PAGE_SIZE;

		// Mostrar encabezado de resultados.
		el.searchHeading.hidden = false;

		el.resultsTitle.textContent = "Resultados en el Catálogo";

		el.resultsInfo.textContent = totalResults === 1
			? "1 resultado encontrado"
			: totalResults + " resultados encontrados";

		el.currentPageInfo.textContent = totalResults > 0
			? "Página " + searchPage + " de " + totalPages
			: "";

		// Mostrar juegos de la página actual.
		globalSearchResults.slice(start, start + PAGE_SIZE).forEach(game => {
			el.searchResults.appendChild(createGameCard(game, true));
		});

		renderSearchPagination(totalPages, searchPage);

		// Desplazarse al comienzo de los resultados solo cuando se solicite.
		if (shouldFocus) {
			el.searchHeading.scrollIntoView({
				behavior: "smooth",
				block: "start"
			});
		}

	}

    function openPlatform(platform, selectedCode = null, registerHistory = true) {
		currentPlatform = platform;
		currentPage = 1;

		const games = gamesForPlatform(platform);
		const platformPoster = getPoster(platform, true);
		const isBronze = normalize(platform.Categoria) === "bronce";

		// Mantener visible el encabezado de resultados.
		if (!openedFromCart) {
			el.mainView.hidden = false;
		}

		el.searchHeading.hidden = openedFromCart;
		el.platformGrid.hidden = openedFromCart;
		el.platformPagination.hidden = openedFromCart;

		el.searchResults.hidden = true;
		el.searchPagination.hidden = true;

		el.platformView.hidden = true;

		// Preparar póster
		el.platformDetailPoster.onerror = () => {
			el.platformDetailPoster.hidden = true;
		};

		el.platformDetailPoster.onload = () => {
			el.platformDetailPoster.hidden = false;
		};

		el.platformDetailPoster.hidden = !platformPoster;
		el.platformDetailPoster.src = platformPoster || "";

		// Categoría y título
		el.platformDetailCategory.innerHTML = `
			<span class="sg-category-badge sg-category-${normalize(platform.Categoria)}">
				${platform.Categoria || ""}
			</span>
		`;

		el.platformDetailTitle.textContent = platform.Titulo;

		// Información de la plataforma
		el.platformDetailFields.innerHTML = `
		<div class="detail-field">
			<span class="detail-field-label">Tipo</span>
			<span class="detail-field-value">${platform.Tipo || "No Disponible"}</span>
		</div>
		<div class="detail-field">
			<span class="detail-field-label">Abreviatura</span>
			<span class="detail-field-value">${platform.Abreviatura || "No Disponible"}</span>
		</div>
		<div class="detail-field">
			<span class="detail-field-label">Tamaño (MB)</span>
			<span class="detail-field-value">${numberValue(platform["Tamaño (MB)"])?.toLocaleString("es-CO") || "No Disponible"}</span>
		</div>
		<div class="detail-field">
			<span class="detail-field-label">Videojuegos Totales</span>
			<span class="detail-field-value">${games.length}</span>
		</div>
	`;

		// Observaciones
		el.platformDetailObservations.textContent = platform.Observaciones || "";
		el.platformDetailObservations.hidden = !platform.Observaciones;

		// Botón de carrito
		el.platformDetailAdd.hidden = !isBronze;
		el.platformDetailAdd.disabled = false;
		el.platformDetailAdd.classList.remove("added");
		el.platformDetailAdd.textContent = "🛒 Agregar al Carrito";
		el.platformDetailFeedback.hidden = true;
		el.platformDetailFeedback.textContent = "";

		// Mostrar botón de colección
		el.viewCollection.hidden = games.length === 0;

		// Abrir modal
		el.platformDetail.classList.add("open");
		el.platformDetail.setAttribute("aria-hidden", "false");

		if (registerHistory) {
			registerSmartGamesHistory("platform");
		}
		
	}

    function showMain(fromHistory = false) {
		
		if (openedFromCart) {

			openedFromCart = false;

			el.platformDetail.classList.remove("open");
			el.platformDetail.setAttribute("aria-hidden", "true");

			el.collectionDetail.classList.remove("open");
			el.collectionDetail.setAttribute("aria-hidden", "true");

			el.section.classList.remove("sg-item-from-cart");
			el.section.hidden = true;

			currentPlatform = null;

			return;
		}
		
		if (
			!fromHistory &&
			history.state?.frikazoSmartGames === "platform"
		) {
			history.back();
			return;
		}
		currentPlatform = null;

		// Cerrar modal de detalle de plataforma
		el.platformDetail.classList.remove("open");
		el.platformDetail.setAttribute("aria-hidden", "true");

		// Cerrar modal de colección
		el.collectionDetail.classList.remove("open");
		el.collectionDetail.setAttribute("aria-hidden", "true");

		// Recuperar catálogo principal
		el.platformView.hidden = true;
		el.mainView.hidden = false;

		el.platformGrid.hidden = true;
		el.platformPagination.hidden = true;

		if (el.search.value.trim()) {
			runGlobalSearch();
		} else {
			el.searchResults.hidden = true;
			/*el.searchHeading.hidden = true;*/
			el.searchPagination.hidden = true;

			el.platformGrid.hidden = false;
			el.platformPagination.hidden = false;
		}
	}

    function runGlobalSearch(shouldFocus = false) {
		const query = normalize(el.search.value.trim());

		el.clearSearch.classList.toggle("visible", Boolean(query));

		if (!query) {
			el.searchResults.hidden = true;
			el.searchPagination.hidden = true;
			el.empty.hidden = true;

			// Restaurar el catálogo de emuladores e instaladores.
			el.platformGrid.hidden = false;
			el.platformPagination.hidden = false;

			renderPlatforms();

			el.searchInfo.textContent = "Puedes Buscar un Videojuego sin importar a que Emulador pertenezca.";

			if (currentPlatform) {
				el.mainView.hidden = true;
				el.platformView.hidden = true;

				el.platformDetail.classList.add("open");
				el.platformDetail.setAttribute("aria-hidden", "false");
			} else {
				el.platformDetail.classList.remove("open");
				el.platformDetail.setAttribute("aria-hidden", "true");

				el.mainView.hidden = false;
			}

			return;
		}

		globalSearchResults = allRecords.filter(record =>
			record.Tipo === "Juego" && (
				normalize(record.Titulo).includes(query) ||
				normalize(record["Titulo Ingles"]).includes(query)
			)
		);

		// Ocultar los modales de plataforma y colección
		el.platformDetail.classList.remove("open");
		el.platformDetail.setAttribute("aria-hidden", "true");

		el.collectionDetail.classList.remove("open");
		el.collectionDetail.setAttribute("aria-hidden", "true");

		el.mainView.hidden = false;
		el.platformView.hidden = true;

		el.platformGrid.hidden = true;
		el.platformPagination.hidden = true;

		el.searchResults.hidden = false;

		el.searchInfo.textContent = `${globalSearchResults.length} Videojuego(s) Encontrado(s) en Todas las Plataformas.`;

		el.empty.hidden = globalSearchResults.length > 0;

		if (!globalSearchResults.length) {

			el.searchHeading.hidden = false;

			el.resultsTitle.textContent = "Resultados en el Catálogo";
			el.resultsInfo.textContent = "0 resultados encontrados";
			el.currentPageInfo.textContent = "";

			el.searchPagination.hidden = true;
			el.searchResults.innerHTML = "";

			return;
		}

		renderGlobalSearchPage(shouldFocus);
	}

    function openGameDetails(game) {
		currentDetailRecord = game;

		const poster = getPoster(game, false);

		el.detailPoster.onerror = () => {
			el.detailPoster.hidden = true;
		};

		el.detailPoster.onload = () => {
			el.detailPoster.hidden = false;
		};

		el.detailPoster.src = poster || "";
		el.detailPoster.hidden = !poster;

		el.detailTitle.textContent = game.Titulo || "";

		// Categoría
		const category = normalize(game.Categoria);
		const categoryName = game.Categoria || "No Disponible";

		el.detailCategory.innerHTML = `
			<span class="sg-category-badge sg-category-${category}">
				${escapeHTML(categoryName)}
			</span>
		`;

		// Campos de información
		const fields = [
			["Consola", game.Consola],
			["Abreviatura", game.Abreviatura],
			["Tamaño (MB)", numberValue(game["Tamaño (MB)"])?.toLocaleString("es-CO")],
			["Observaciones", game.Observaciones]
		];

		el.detailFields.innerHTML = fields
			.filter(([label, value]) =>
				value !== null &&
				value !== undefined &&
				String(value).trim() !== ""
			)
			.map(([label, value]) => `
				<div class="detail-field">
					<span class="detail-field-label">${escapeHTML(label)}</span>
					<span class="detail-field-value">${escapeHTML(String(value))}</span>
				</div>
			`)
			.join("");

		// Mensaje según la categoría
		if (category === "bronce") {
			el.detailPurchase.textContent =
				"Este Videojuego Viene Incluido en la Colección de Juegos de su Consola.\nPuedes tenerlo al Adquirir el Emulador con su Colección Completa.";
		} else if (category === "plata" || category === "oro") {
			el.detailPurchase.textContent =
				"Juego Individual.\nAl Adquirirlo, el Emulador viene Incluido.";
		} else if (
			category === "diamante" &&
			normalize(getPlatformForGame(game)?.Titulo) === "celulargaming"
		) {
			el.detailPurchase.textContent =
				"Juego Individual.\nAl Adquirirlo, el Emulador viene Incluido.";
		} else if (category === "diamante") {
			el.detailPurchase.textContent =
				"Juego Individual.\nDebe Instalarse en el PC.";
		} else {
			el.detailPurchase.textContent = "";
		}

		// Botones según categoría
		const isBronze = category === "bronce";
		const hasPlatform = getPlatformForGame(game);

		el.detailEmulator.hidden = !hasPlatform;
		el.detailEmulator.textContent =
			normalize(getPlatformForGame(game)?.Titulo) === "pcgaming"
				? "🎮 Juegos PC Gaming"
				: "🎮 Emulador";
		
		el.detailAdd.hidden = isBronze;
		el.detailAdd.disabled = false;
		el.detailAdd.classList.remove("added");
		el.detailAdd.textContent = "🛒 Agregar al Carrito";

		el.detailTrailer.hidden = false;

		// Reiniciar mensaje de confirmación
		el.detailFeedback.hidden = true;
		el.detailFeedback.textContent = "";

		// Abrir ficha
		el.detail.classList.add("open");
		el.detail.setAttribute("aria-hidden", "false");
		registerSmartGamesHistory("game");
		
		document.body.style.overflow = "hidden";
	}

    function closeGameDetails(fromHistory = false) {

		if (
			!openedFromCart &&
			!fromHistory &&
			history.state?.frikazoSmartGames === "game"
		) {
			history.back();
			return;
		}

		el.detail.classList.remove("open");
		el.detail.setAttribute("aria-hidden", "true");
		document.body.style.overflow = "";
		currentDetailRecord = null;
		
		if (openedFromCart && !fromHistory) {
			openedFromCart = false;
			el.section.classList.remove("sg-item-from-cart");
			el.section.hidden = true;
		}
	}

    function shuffle(items) {
        const copy = [...items];
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    }
	
	function connectSmartGamesBannerEvents() {

		const track = el.bannerTrack;
		const banner = el.banner;
		const windowElement = banner.querySelector(".sg-banner-window");

		if (!track || !windowElement) return;

		let startX = 0;
		let startTime = 0;
		let bannerAnimation = null;
		let bannerDuration = 0;
		let bannerWidth = 0;
		let isDragging = false;
		let suppressBannerClick = false;

		windowElement.addEventListener("click", event => {

			if (suppressBannerClick) {
				event.preventDefault();
				event.stopPropagation();
				suppressBannerClick = false;
			}

		}, true);

		windowElement.addEventListener("pointerdown", event => {

			if (event.pointerType === "mouse" && event.button !== 0) return;

			bannerAnimation = track.getAnimations()[0];

			if (!bannerAnimation) return;

			const timing = bannerAnimation.effect.getComputedTiming();

			bannerDuration = timing.duration;

			bannerWidth = track.firstElementChild?.getBoundingClientRect().width || 0;

			if (!bannerWidth || !bannerDuration) return;

			startX = event.clientX;
			startTime = Number(bannerAnimation.currentTime) || 0;

			isDragging = true;
			suppressBannerClick = false;

			banner.classList.add("is-paused", "is-dragging");

			windowElement.setPointerCapture(event.pointerId);

		});

		windowElement.addEventListener("pointermove", event => {

			if (!isDragging || !bannerAnimation) return;

			const deltaX = event.clientX - startX;

			if (Math.abs(deltaX) > 5) {
				suppressBannerClick = true;
			}

			let newTime = startTime - (deltaX / bannerWidth) * bannerDuration;

			newTime = ((newTime % bannerDuration) + bannerDuration) % bannerDuration;

			bannerAnimation.currentTime = newTime;

		});

		const finishDragging = event => {

			if (!isDragging) return;

			isDragging = false;

			banner.classList.remove("is-dragging");
			banner.classList.remove("is-paused");

			if (bannerAnimation) {
				bannerAnimation.play();
			}

		};

		windowElement.addEventListener("pointerup", finishDragging);
		windowElement.addEventListener("pointercancel", finishDragging);

		windowElement.addEventListener("lostpointercapture", finishDragging);

	}
	
    function initializeBanner() {
        const perCategory = Number(CONFIG.BANNER_GAMES_PER_CATEGORY) || 10;
        bannerGames = [];
        CATEGORY_ORDER.forEach(category => {
            const group = shuffle(allRecords.filter(record => record.Tipo === "Juego" && record.Categoria === category));
            bannerGames.push(...group.slice(0, perCategory));
        });
        bannerGames = shuffle(bannerGames);
        el.bannerTrack.innerHTML = "";
        if (!bannerGames.length) return;
        const makeGroup = duplicate => {
            const group = document.createElement("div");
            group.className = "sg-banner-group";
            if (duplicate) group.setAttribute("aria-hidden", "true");
            bannerGames.forEach(game => {
                const button = document.createElement("button");
                button.type = "button";
                button.className = "sg-banner-card";
                const poster = createPoster(getPoster(game, false), game.Titulo, "sg-banner-poster");
                const title = document.createElement("span");
                title.textContent = game.Titulo;
                const category = document.createElement("small");
                category.textContent = game.Abreviatura || game.Consola || "";
                button.append(poster, title, category);
                button.addEventListener("click", () => {
                    setMode(true);
					openGameDetails(game);
                });
                if (duplicate) button.tabIndex = -1;
                group.appendChild(button);
            });
            return group;
        };
        el.bannerTrack.append(makeGroup(false), makeGroup(true));
		connectSmartGamesBannerEvents();
    }

    async function initialize() {
        if (!el.section || !el.smartMode || !el.movieMode) return;
        if (el.movieBanner) movieBannerWasHidden = el.movieBanner.hidden;
        el.smartMode.addEventListener("click", () => setMode(true));
        el.movieMode.addEventListener("click", () => setMode(false));
        el.search.addEventListener("input", () => {

			// Mostrar u ocultar el botón para limpiar el buscador.
			el.clearSearch.classList.toggle(
				"visible",
				Boolean(el.search.value.trim())
			);

			// Actualizar resultados sin desplazar la pantalla.
			runGlobalSearch();

		});

		// BUSCAR DESDE EL TECLADO DEL CELULAR

		el.search.addEventListener("search", () => {

			searchPage = 1;

			runGlobalSearch(true);

			// Ocultar el teclado del celular.
			el.search.blur();

		});


		// BOTÓN DE BÚSQUEDA (LUPA)

		document.getElementById("searchSmartGamesButton").addEventListener("click", () => {

			searchPage = 1;

			runGlobalSearch(true);

			// Ocultar el teclado del celular.
			el.search.blur();

		});
		
        el.clearSearch.addEventListener("click", () => {
            el.search.value = "";
            runGlobalSearch();
            el.search.focus();
        });
        el.detailClose.addEventListener("click", closeGameDetails);
        el.detailOverlay.addEventListener("click", closeGameDetails);
        el.detailAdd.addEventListener("click", () => {
			if (!currentDetailRecord) return;

			const added = addGameToCart(currentDetailRecord);

			if (!added) {
				el.detailFeedback.textContent = "Este Videojuego, Ya está en tu Carrito.";
				el.detailFeedback.hidden = false;
				return;
			}

			el.detailAdd.disabled = true;
			el.detailAdd.classList.add("added");
			el.detailAdd.textContent = "¡✓ Agregado al Carrito!";

			el.detailFeedback.textContent = "¡Agregado al Carrito Correctamente!";
			el.detailFeedback.hidden = false;
		});
		el.detailPoster.addEventListener("click", () => {
			if (!el.detailPoster.hidden && el.detailPoster.src) {
				window.FRIKAZO_POSTER_VIEWER.open(
					el.detailPoster.src,
					el.detailPoster.alt
				);
			}
		});
		el.detailTrailer.addEventListener("click", () => {
			if (!currentDetailRecord) return;

			const title = String(
				currentDetailRecord.Titulo || ""
			).trim();

			const consoleAbbreviation = String(
				currentDetailRecord.Abreviatura || ""
			).trim();

			const searchText = `${title} ${consoleAbbreviation}`;

			const youtubeURL =
				`https://www.youtube.com/results?search_query=${encodeURIComponent(searchText)}`;

			window.open(youtubeURL, "_blank");
		});
		el.detailEmulator.addEventListener("click", () => {

			if (!currentDetailRecord) return;

			const platform = getPlatformForGame(currentDetailRecord);

			if (!platform) return;

			// Cerrar visualmente las fichas anteriores sin retroceder.
			closeGameDetails(true);

			el.collectionDetail.classList.remove("open");
			el.collectionDetail.setAttribute("aria-hidden", "true");

			// Sustituir el estado actual del historial.
			if (smartGamesHistory.length > 0) {
				smartGamesHistory.pop();
			}

			history.replaceState(
				{
					...(history.state || {}),
					frikazoSmartGames: "platform"
				},
				""
			);

			// Abrir la ficha del emulador sin crear otra entrada.
			openPlatform(platform, null, false);

		});
        el.platformDetailAdd.addEventListener("click", () => {
			if (!currentPlatform) return;

			const added = addCollectionToCart(currentPlatform);

			if (!added) {
				el.platformDetailFeedback.textContent = "Este Emulador, Ya está en tu Carrito.";
				el.platformDetailFeedback.hidden = false;
				return;
			}

			el.platformDetailAdd.disabled = true;
			el.platformDetailAdd.classList.add("added");
			el.platformDetailAdd.textContent = "¡✓ Agregado al Carrito!";

			el.platformDetailFeedback.textContent = "¡Agregado al Carrito Correctamente!";
			el.platformDetailFeedback.hidden = false;
		});
		
		el.platformDetailPoster.addEventListener("click", () => {
			if (el.platformDetailPoster.hidden || !el.platformDetailPoster.src) return;

			window.FRIKAZO_POSTER_VIEWER?.open(
				el.platformDetailPoster.src,
				el.platformDetailPoster.alt
			);
		});

		// Cerrar detalle de emulador o instalador
		const closePlatformDetail = () => {
			showMain();
		};

		el.platformDetailClose.addEventListener("click", closePlatformDetail);
		el.platformDetailOverlay.addEventListener("click", closePlatformDetail);
		
		// Abrir colección de juegos
		el.viewCollection.addEventListener("click", openCollectionDetail);

		// Cerrar colección de juegos
		const closeCollectionDetail = (fromHistory = false) => {

			if (
				!fromHistory &&
				smartGamesHistory[smartGamesHistory.length - 1] === "collection"
			) {
				history.back();
				return;
			}

			el.collectionDetail.classList.remove("open");
			el.collectionDetail.setAttribute("aria-hidden", "true");

		};

		el.collectionDetailClose.addEventListener("click", closeCollectionDetail);
		el.collectionDetailOverlay.addEventListener("click", closeCollectionDetail);

		// Abrir detalle individual del videojuego seleccionado
		el.collectionDetailGrid.addEventListener("click", event => {
			const card = event.target.closest(".sg-collection-game-card");
			if (!card) return;

			const game = allRecords.find(
				item => String(item.Codigo) === String(card.dataset.code)
			);

			if (game) openGameDetails(game);
		});
		
        document.addEventListener("keydown", event => {
			if (event.key !== "Escape") return;

			// Cerrar primero la colección, si está abierta
			if (el.collectionDetail.classList.contains("open")) {
				closeCollectionDetail();
				return;
			}

			// Cerrar detalle de emulador o instalador
			if (el.platformDetail.classList.contains("open")) {
				closePlatformDetail();
				return;
			}

			// Cerrar detalle individual del videojuego
			if (el.detail.classList.contains("open")) {
				closeGameDetails();
			}
		});
        el.cartButton.addEventListener("click", () => window.FRIKAZO_CART?.open());
        el.platformGrid.addEventListener("click", event => {
            const card = event.target.closest(".sg-platform-card");
            if (!card || event.target.closest("button")) return;
            const title = card.querySelector("h4")?.textContent;
            const platform = platforms.find(item => item.Titulo === title);
            if (platform) openPlatform(platform);
        });

        try {
            const response = await fetch(JSON_URL, { cache: "no-store" });
            if (!response.ok) throw new Error(`No se pudo Cargar ${JSON_URL}. Codigo HTTP: ${response.status}`);
            const data = await response.json();
            if (!Array.isArray(data)) throw new Error("SmartGames.json Debe contener un Arreglo de Registros.");
            allRecords = data.filter(record => record && typeof record === "object" && record.Codigo && record.Titulo && record.Tipo);
            if (!allRecords.length) throw new Error("SmartGames.json No contiene Registros Validos.");
            platforms = allRecords.filter(record => record.Tipo === "Emulador" || record.Tipo === "Instalador");
            /*platforms.sort((a, b) => CATEGORY_ORDER.indexOf(a.Categoria) - CATEGORY_ORDER.indexOf(b.Categoria) || a.Titulo.localeCompare(b.Titulo, "es"));*/
            el.loading.hidden = true;
            renderPlatforms();
            try {
                await window.CATALOGO_DRIVE.loadSmartGamesPosters(CONFIG.SMART_GAMES_POSTERS_FOLDER_ID);
            } catch (posterError) {
                console.warn("Smart Games seguira Funcionando sin algunos Posteres:", posterError);
            }
            initializeBanner();
            el.banner.hidden = !isActive || !bannerGames.length;
            renderPlatforms();
        } catch (error) {
            console.error("Error iniciando Smart Games:", error);
            showError(error.message || "No se pudo Iniciar Smart Games.");
        }
    }

    window.FRIKAZO_SMARTGAMES = {
        isActive: () => isActive,
        onMovieBannerReady: () => {
            movieBannerWasHidden = el.movieBanner.hidden;
            if (isActive) el.movieBanner.hidden = true;
        },
        onCartOpen: () => {
            if (!isActive) return;
            pausedForCart = true;
            el.section.hidden = true;
        },
        onCartClose: () => {
			if (!isActive || !pausedForCart) return;

			pausedForCart = false;
			openedFromCart = false;

			el.section.classList.remove("sg-item-from-cart");
			el.section.hidden = false;

			el.mainView.hidden = false;
			el.searchPanel.hidden = false;
			el.cartButton.hidden = false;

			el.banner.hidden = !bannerGames.length;
		},
        openItem: item => {

			openedFromCart = true;
			el.section.hidden = false;
			el.section.classList.add("sg-item-from-cart");
			el.mainView.hidden = true;
			el.searchPanel.hidden = true;
			el.cartButton.hidden = true;

			// Si es un videojuego individual, abrir su ficha.
			if (item.productType === "individual") {

				const game = allRecords.find(record =>
					record.Tipo === "Juego" &&
					String(record.Codigo) === String(item.code)
				);

				if (game) {
					openGameDetails(game);
				}

				return;
			}

			// Si es una colección, abrir la ficha del emulador.
			if (item.productType === "collection") {

				const platform = platforms.find(p =>
					platformKey(p.Abreviatura) === platformKey(item.abbreviation)
				);

				if (platform) {
					openPlatform(platform);
				}

			}

		}
    };

    document.addEventListener("DOMContentLoaded", initialize);
	
	// =====================================================
	// CONTROL DEL BOTÓN ATRÁS DEL NAVEGADOR
	// =====================================================

	function getOpenSmartGamesView() {

		if (el.detail.classList.contains("open")) {
			return "game";
		}

		if (el.collectionDetail.classList.contains("open")) {
			return "collection";
		}

		if (el.platformDetail.classList.contains("open")) {
			return "platform";
		}

		return null;

	}

	Object.assign(window.FRIKAZO_SMARTGAMES, {

		hasOpenView: () => {
			return getOpenSmartGamesView() !== null;
		},

		handleBack: (event) => {

			const currentView = getOpenSmartGamesView();

			const previousView =
				event?.state?.frikazoSmartGames || null;

			// No cerrar otra interfaz si el historial
			// ya corresponde a la vista que está abierta.
			if (!currentView || currentView === previousView) {
				return false;
			}

			if (currentView === "game") {
				closeGameDetails();
			}
			else if (currentView === "collection") {
				el.collectionDetail.classList.remove("open");
				el.collectionDetail.setAttribute("aria-hidden", "true");
			}
			else if (currentView === "platform") {
				showMain();
			}

			return true;

		}

	});
	
})();
