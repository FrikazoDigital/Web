/* =========================================================
   PANTALLA COMPLETA - FRIKAZO DIGITAL
   ========================================================= */

(() => {

    const initializeFullscreen = () => {

        const button = document.getElementById("fullscreenToggle");
        const enterIcon = document.getElementById("fullscreenEnterIcon");
        const exitIcon = document.getElementById("fullscreenExitIcon");

        if (!button || !enterIcon || !exitIcon) {
            return;
        }

        // Detectar compatibilidad con pantalla completa
        const requestFullscreen =
            document.documentElement.requestFullscreen ||
            document.documentElement.webkitRequestFullscreen;

        const exitFullscreen =
            document.exitFullscreen ||
            document.webkitExitFullscreen;

        const fullscreenSupported =
            typeof requestFullscreen === "function" &&
            typeof exitFullscreen === "function" &&
            (
                document.fullscreenEnabled !== false &&
                document.webkitFullscreenEnabled !== false
            );

        // Ocultar el botón si el navegador no admite esta función
        if (!fullscreenSupported) {
            button.hidden = true;
            return;
        }

        // Obtener el elemento que está en pantalla completa
        const getFullscreenElement = () => {
            return (
                document.fullscreenElement ||
                document.webkitFullscreenElement ||
                null
            );
        };

        // Actualizar el botón según el estado actual
        const updateFullscreenButton = () => {

            const isFullscreen = Boolean(getFullscreenElement());

            enterIcon.hidden = isFullscreen;
            exitIcon.hidden = !isFullscreen;

            button.setAttribute(
                "aria-label",
                isFullscreen
                    ? "Salir de pantalla completa"
                    : "Activar pantalla completa"
            );

            button.title = isFullscreen
                ? "Salir de pantalla completa"
                : "Activar pantalla completa";
        };

        // Activar o salir de pantalla completa
        button.addEventListener("click", async () => {

            try {

                if (getFullscreenElement()) {

                    if (document.exitFullscreen) {
                        await document.exitFullscreen();
                    } else if (document.webkitExitFullscreen) {
                        document.webkitExitFullscreen();
                    }

                } else {

                    const element = document.documentElement;

                    if (element.requestFullscreen) {
                        await element.requestFullscreen();
                    } else if (element.webkitRequestFullscreen) {
                        element.webkitRequestFullscreen();
                    }

                }

            } catch (error) {

                console.warn(
                    "No fue posible cambiar el modo de pantalla completa:",
                    error
                );

            }

        });

        // Detectar cambios de pantalla completa
        document.addEventListener(
            "fullscreenchange",
            updateFullscreenButton
        );

        document.addEventListener(
            "webkitfullscreenchange",
            updateFullscreenButton
        );

        // Mostrar el botón cuando la función está disponible
        button.hidden = false;

        updateFullscreenButton();

    };

    // Inicializar cuando el documento esté preparado
    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initializeFullscreen
        );

    } else {

        initializeFullscreen();

    }

})();







