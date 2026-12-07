const CACHE_NAME = "frikazo-images-v1";
const CACHE_PREFIX = "frikazo-images-";

// Instalar el Service Worker
self.addEventListener("install", event => {
    self.skipWaiting();
});

// Activar y limpiar versiones antiguas de la caché
self.addEventListener("activate", event => {
    event.waitUntil(
        (async () => {
            const cacheNames = await caches.keys();

            await Promise.all(
                cacheNames
                    .filter(name =>
                        name.startsWith(CACHE_PREFIX) &&
                        name !== CACHE_NAME
                    )
                    .map(name => caches.delete(name))
            );

            await self.clients.claim();
        })()
    );
});

// Interceptar las solicitudes de imágenes
self.addEventListener("fetch", event => {

    const request = event.request;

    // Solo solicitudes GET de imágenes
    if (
        request.method !== "GET" ||
        request.destination !== "image"
    ) {
        return;
    }

    // Solo direcciones HTTP y HTTPS
    const url = new URL(request.url);

    if (
        url.protocol !== "http:" &&
        url.protocol !== "https:"
    ) {
        return;
    }

    event.respondWith(
        (async () => {

            const cache = await caches.open(CACHE_NAME);

            // 1. Buscar primero la imagen guardada
            const cachedResponse = await cache.match(request);

            if (cachedResponse) {
                return cachedResponse;
            }

            // 2. Si no existe, descargarla
            try {

                const response = await fetch(request);

                // Guardar respuestas correctas y respuestas opacas
                // (estas últimas pueden aparecer con imágenes externas)
                if (
                    response.ok ||
                    response.type === "opaque"
                ) {
                    try {
                        await cache.put(
                            request,
                            response.clone()
                        );
                    } catch (cacheError) {
                        console.warn(
                            "No se pudo guardar la imagen en caché:",
                            cacheError
                        );
                    }
                }

                return response;

            } catch (error) {

                // Si falla Internet, intentar usar una copia guardada
                if (cachedResponse) {
                    return cachedResponse;
                }

                return Response.error();
            }

        })()
    );
});







