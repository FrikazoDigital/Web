/* =========================================================
   FRIKAZO DIGITAL - CACHÉ PERSISTENTE DE IMÁGENES
   Archivo: sw.js
   ========================================================= */

const CACHE_NAME = "frikazo-images-v1";
const CACHE_PREFIX = "frikazo-images-";


// =========================================================
// OBTENER URL BASE SIN LA VERSIÓN DEL PÓSTER
// =========================================================

function getBaseImageUrl(url) {

    const parsedUrl = new URL(url);

    // Solo gestionar imágenes que tengan nuestro identificador
    if (!parsedUrl.searchParams.has("frikazo_v")) {
        return null;
    }

    parsedUrl.searchParams.delete("frikazo_v");

    return parsedUrl.href;

}


// =========================================================
// INSTALAR SERVICE WORKER
// =========================================================

self.addEventListener("install", event => {

    self.skipWaiting();

});


// =========================================================
// ACTIVAR Y LIMPIAR CACHÉS DE VERSIONES ANTIGUAS
// =========================================================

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


// =========================================================
// ELIMINAR VERSIONES ANTIGUAS DE UN MISMO PÓSTER
// =========================================================

async function cleanOldPosterVersions(cache, currentRequest) {

    const currentBaseUrl = getBaseImageUrl(
        currentRequest.url
    );

    // No modificar imágenes que no pertenezcan al sistema
    if (!currentBaseUrl) {
        return;
    }

    const requests = await cache.keys();

    await Promise.all(

        requests.map(async oldRequest => {

            // No eliminar la versión actual
            if (oldRequest.url === currentRequest.url) {
                return;
            }

            const oldBaseUrl = getBaseImageUrl(
                oldRequest.url
            );

            // Eliminar únicamente versiones del mismo póster
            if (oldBaseUrl === currentBaseUrl) {

                await cache.delete(oldRequest);

            }

        })

    );

}


// =========================================================
// BUSCAR UNA VERSIÓN ANTERIOR DEL PÓSTER
// Se utiliza como respaldo si no hay conexión
// =========================================================

async function findPreviousPosterVersion(cache, request) {

    const currentBaseUrl = getBaseImageUrl(
        request.url
    );

    if (!currentBaseUrl) {
        return null;
    }

    const requests = await cache.keys();

    for (const oldRequest of requests) {

        const oldBaseUrl = getBaseImageUrl(
            oldRequest.url
        );

        if (oldBaseUrl === currentBaseUrl) {

            const response = await cache.match(oldRequest);

            if (response) {
                return response;
            }

        }

    }

    return null;

}


// =========================================================
// INTERCEPTAR SOLICITUDES DE IMÁGENES
// =========================================================

self.addEventListener("fetch", event => {

    const request = event.request;

    // Solo solicitudes GET de imágenes
    if (
        request.method !== "GET" ||
        request.destination !== "image"
    ) {
        return;
    }

    const url = new URL(request.url);

    // Solo direcciones HTTP y HTTPS
    if (
        url.protocol !== "http:" &&
        url.protocol !== "https:"
    ) {
        return;
    }

    event.respondWith(

        (async () => {

            const cache = await caches.open(CACHE_NAME);

            // 1. Buscar primero la versión solicitada
            const cachedResponse = await cache.match(request);

            if (cachedResponse) {
                return cachedResponse;
            }

            // 2. Si no existe, intentar descargarla
            try {

                const response = await fetch(request);

                // Guardar respuestas correctas y opacas
                if (
                    response.ok ||
                    response.type === "opaque"
                ) {

                    try {

                        // Guardar primero la nueva versión
                        await cache.put(
                            request,
                            response.clone()
                        );

                        // Después eliminar las versiones anteriores
                        await cleanOldPosterVersions(
                            cache,
                            request
                        );

                    } catch (cacheError) {

                        console.warn(
                            "No se pudo actualizar la caché:",
                            cacheError
                        );

                    }

                }

                return response;

            } catch (error) {

                // 3. Si falla Internet, buscar una versión anterior
                const previousVersion =
                    await findPreviousPosterVersion(
                        cache,
                        request
                    );

                if (previousVersion) {
                    return previousVersion;
                }

                return Response.error();

            }

        })()

    );

});