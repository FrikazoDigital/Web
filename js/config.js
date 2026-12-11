/* =========================================================
   MI CATÁLOGO - CONFIGURACIÓN GENERAL
   ========================================================= */

window.CATALOGO_CONFIG = {

    // Nombre que aparecerá en la página
    BRAND_NAME: "Frikazo Digital",

    // Iniciales del logo
    BRAND_INITIALS: "FD",

    // Ruta del archivo JSON
    JSON_URL: "https://raw.githubusercontent.com/FrikazoDigital/Web/refs/heads/main/Catalogo.json",

    // Google Drive API Key
    GOOGLE_DRIVE_API_KEY: "AIzaSyAqXzpAygpJBYRd_f_OcLG1KvcdGX6E3sk",

    // ID de la carpeta principal "Posteres"
    POSTERS_ROOT_FOLDER_ID: "1u4u0gRj3mMKFtoDKX7xylt4dwCVkzSZb",

    // Cantidad de películas por página
    PAGE_SIZE: 18,

    // Tamaño máximo de los pósteres
    POSTER_WIDTH: 1000,

    // Mostrar información de depuración en consola
    DEBUG: true,
	
	// Excepciones en Genero
	GENRE_FOLDER_MAP: {
		"DC Comic (Actores)": "DC Comic",
		"DC Comic (Animado)": "DC Comic",
		"Marvel (Actores - MCU)": "Marvel",
		"Marvel (Actores)": "Marvel",
		"Marvel (Animado)": "Marvel"
	},
	
	// CONFIGURACIÓN DE ETIQUETAS NUEVO
	// "days"	Últimos 30 días
	// "count"	Últimos 10 títulos
	// "off"	Desactivar etiqueta
	NEW_BADGE_MODE: "days",
	NEW_BADGE_DAYS: 365,
	NEW_BADGE_COUNT: 20,
	
	// DISEÑO DE LA ETIQUETA NUEVO
	// "ribbon"		Cinta diagonal
	// "pill"		Cápsula roja
	// "neon"		Verde neón
	// "burst"		Explosiva
	// "animated"	Animada
	NEW_BADGE_STYLE: "animated",
	
	BANNER_MOVIES_PER_CATEGORY: 10,
	
	// Numero WhatsApp
	WHATSAPP_NUMBER: "573006318594",
	
	PRICES_PDF_URL: "https://drive.google.com/file/d/1YIgYnww_CKUL_SgoTymLS2Cso9zW45m4/view?usp=sharing",
	
	//Precios Peliculas y Series
	MOVIE_PRICE: 4000,
	SERIES_PRICE: 20000,
	TICKET_VALUE: 100,
	
	// =====================================================
    // CONFIGURACIÓN SMART GAMES
    // =====================================================

    // Archivo JSON de videojuegos
    SMART_GAMES_JSON_URL: "SmartGames.json",

    // ID de la carpeta raíz "Smart Games" de Google Drive
    SMART_GAMES_POSTERS_FOLDER_ID: "1JJpIkIXARVXnO_uCVINi1cYo_4GtgM9m",

    // Videojuegos por página
    SMART_GAMES_PAGE_SIZE: 20,

    // Precios por categoría (COP)
    // Bronce: precio de la colección completa
    // Plata, Oro y Diamante: precio por videojuego individual
    SMART_GAMES_PRICE_BRONCE: 50000,
    SMART_GAMES_PRICE_PLATA: 10000,
    SMART_GAMES_PRICE_ORO: 20000,
    SMART_GAMES_PRICE_DIAMANTE: 30000,

    // Videojuegos por categoría que aparecerán en el banner
    BANNER_GAMES_PER_CATEGORY: 10
};







