/* ===================================================== */
/* JUEGO: RECURSOS Y DATOS BASE                          */
/* ===================================================== */

/* Define los sonidos que se usan como retroalimentación del juego. */
const sonidoCorrecto = new Audio("audio/correcto.mp3");
const sonidoError = new Audio("audio/error.mp3");
const sonidoVictoria = new Audio("audio/victoria.mp3");
/* Identifican en localStorage el avance del cuestionario y la actividad creativa. */
const CLAVE_PROGRESO_JUEGO = "silabandoJuego1Progreso";
const CLAVE_RETO_ACTIVO = "silabandoJuego2Reto";
const CLAVE_TEXTO_JUEGO = "silabandoJuego2Texto";


/* Contiene las preguntas y respuestas que alimentan el reto principal. */
let preguntas = [

    {
        texto: "Ayer por la tarde caminé por el parque del barrio mientras el sol comenzaba a ocultarse. Los niños jugaban cerca de la fuente y un perro corría detrás de una pelota roja. De pronto comenzó a soplar un viento suave y las hojas de los árboles se movían como si bailaran.",
        respuesta: "narrativo"
    },

    {
        texto: "La biblioteca del colegio es un lugar tranquilo y ordenado. Sus estanterías altas están llenas de libros de diferentes colores y tamaños. Las mesas de madera están colocadas cerca de grandes ventanas por donde entra la luz natural que ilumina todo el espacio.",
        respuesta: "descriptivo"
    },

    {
        texto: "El sistema solar está formado por el Sol y todos los cuerpos celestes que giran a su alrededor, como los planetas, los satélites y los asteroides. Los planetas siguen órbitas definidas debido a la fuerza de gravedad que ejerce el Sol.",
        respuesta: "expositivo"
    },

    {
        texto: "Cuando Marta llegó a casa después de la escuela, encontró una caja misteriosa sobre la mesa. Con curiosidad la abrió y descubrió dentro una pequeña planta. Su madre le explicó que era un regalo para que aprendiera a cuidarla todos los días.",
        respuesta: "narrativo"
    },

    {
        texto: "Los bosques tropicales son ecosistemas muy ricos en biodiversidad. En ellos habitan miles de especies de plantas y animales que dependen del clima húmedo y cálido para sobrevivir. Estos bosques también ayudan a regular el clima del planeta.",
        respuesta: "expositivo"
    }

];

/* Señala cuál pregunta del reto principal está activa en este momento. */
let indice = 0;

/* ===================================================== */
/* PERSISTENCIA DEL JUEGO CON WEB STORAGE                */
/* ===================================================== */

/* Guarda el estado actual del reto principal para recuperarlo al volver. */
function guardarProgresoJuego(estado) {

    try {
        window.localStorage.setItem(
            CLAVE_PROGRESO_JUEGO,
            JSON.stringify({
                indice: indice,
                estado: estado
            })
        );
    } catch (error) {
        return;
    }

}

/* Recupera el avance guardado del reto principal si existe. */
function restaurarProgresoJuego() {

    try {
        const valorGuardado = window.localStorage.getItem(CLAVE_PROGRESO_JUEGO);
        const progreso = valorGuardado ? JSON.parse(valorGuardado) : null;

        if (!progreso || typeof progreso !== "object") {
            return {
                indice: 0,
                estado: "en-progreso"
            };
        }

        const indiceGuardado = Number.isInteger(progreso.indice) ? progreso.indice : 0;
        const estadoGuardado = typeof progreso.estado === "string" ? progreso.estado : "en-progreso";

        return {
            indice: Math.max(0, Math.min(indiceGuardado, preguntas.length)),
            estado: estadoGuardado
        };
    } catch (error) {
        return {
            indice: 0,
            estado: "en-progreso"
        };
    }

}

/* Guarda el reto creativo elegido para mantener el contexto entre visitas. */
function guardarRetoActivo(reto) {

    try {
        window.localStorage.setItem(CLAVE_RETO_ACTIVO, reto);
    } catch (error) {
        return;
    }

}

/* Guarda el texto escrito por el usuario en el segundo reto. */
function guardarTextoUsuario() {

    const campoTexto = document.getElementById("textoUsuario");

    if (!campoTexto) {
        return;
    }

    try {
        window.localStorage.setItem(CLAVE_TEXTO_JUEGO, campoTexto.value);
    } catch (error) {
        return;
    }

}

/* Recupera el reto creativo y el texto del usuario cuando la página vuelve a abrirse. */
function restaurarJuegoCreativo() {

    const campoTexto = document.getElementById("textoUsuario");
    const retoElegido = document.getElementById("retoElegido");
    let retoGuardado = null;
    let textoGuardado = null;

    try {
        retoGuardado = window.localStorage.getItem(CLAVE_RETO_ACTIVO);
        textoGuardado = window.localStorage.getItem(CLAVE_TEXTO_JUEGO);
    } catch (error) {
        retoGuardado = null;
        textoGuardado = null;
    }

    if (retoGuardado && retoElegido) {
        retoElegido.innerText = "Reto activo: " + retoGuardado;
    }

    if (campoTexto && textoGuardado) {
        campoTexto.value = textoGuardado;
    }

    if (campoTexto) {
        campoTexto.addEventListener("input", guardarTextoUsuario);
    }

}

/* Inicializa el estado persistente de los juegos al terminar de cargar la página. */
function inicializarJuegosConPersistencia() {

    const progreso = restaurarProgresoJuego();

    indice = progreso.indice;

    restaurarJuegoCreativo();

    if (progreso.estado === "ganaste") {
        mostrarFinal("ganaste");
        return;
    }

    if (progreso.estado === "perdiste") {
        mostrarFinal("perdiste");
        return;
    }

    cargarPregunta();

}

/* ===================================================== */
/* JUEGO 1: IDENTIFICACION DE TIPOS DE TEXTO             */
/* ===================================================== */

/* Carga la pregunta actual y restablece la retroalimentación visual del reto. */
function cargarPregunta() {

    if (indice < preguntas.length) {

        document.getElementById("contadorPregunta").innerText =
            "Pregunta " + (indice + 1) + " de " + preguntas.length;

        document.getElementById("textoJuego").innerText =
            preguntas[indice].texto;

        document.getElementById("mensajeRapido").innerText = "";

        document.getElementById("imagenPizarra").src = "img/inicio.png";

        document.getElementById("botonesJuego1").style.display = "flex";

    } else {

        mostrarFinal("ganaste");

    }

}

/* Verifica la respuesta elegida y decide si el usuario avanza o pierde. */
function verificar(res) {

    const mensaje = document.getElementById("mensajeRapido");
    const imagen = document.getElementById("imagenPizarra");

    if (res === preguntas[indice].respuesta) {

        sonidoCorrecto.play();

        mensaje.innerText = "¡Muy bien! ¡Es correcto!";
        mensaje.style.color = "#1b5e20";

        imagen.src = "img/correcto.png";

        indice++;
        guardarProgresoJuego("en-progreso");

        setTimeout(cargarPregunta, 1500);

    } else {

        sonidoError.play();
        guardarProgresoJuego("perdiste");

        mostrarFinal("perdiste");

    }

}

/* Muestra la ventana final con el resultado acumulado del juego. */
function mostrarFinal(estado) {

    const modal = document.getElementById("superposicion-resultado");
    const caja = document.getElementById("contenedor-mensaje");

    document.getElementById("botonesJuego1").style.display = "none";

    guardarProgresoJuego(estado);

    if (estado === "ganaste") {

        sonidoVictoria.play();

        caja.innerHTML = `
        <img src="img/ganar.png">
        <h2>🏆 ¡GANASTE! 🏆</h2>
        <p>¡EXCELENTE TRABAJO!</p>
        <button class="boton-reintento" onclick="reiniciar()">Jugar de nuevo</button>
        `;

    } else {

        caja.innerHTML = `
        <img src="img/error.png">
        <h2>😞 ¡VUELVE A INTENTARLO! 😞</h2>
        <p>¡TÚ PUEDES LOGRARLO!</p>
        <button class="boton-reintento" onclick="reiniciar()">Reintentar</button>
        `;

    }

    modal.classList.remove("oculto");

}

/* Reinicia el juego principal para comenzar otra ronda desde la primera pregunta. */
function reiniciarJuegoPrincipal() {

    indice = 0;
    guardarProgresoJuego("en-progreso");

    document.getElementById("superposicion-resultado").classList.add("oculto");

    cargarPregunta();

}

/* Mantiene compatibilidad con los botones de reintento ya existentes. */
function reiniciar() {

    reiniciarJuegoPrincipal();

}

/* ===================================================== */
/* JUEGO 2: ESCRITURA CREATIVA                           */
/* ===================================================== */

/* Activa el reto seleccionado y lo muestra en pantalla para guiar al usuario. */
function seleccionarReto(r) {

    document.getElementById("retoElegido").innerText =
        "Reto activo: " + r;

    guardarRetoActivo(r);

}

/* Limpia el reto elegido y el texto del segundo juego. */
function limpiarJuegoCreativo() {

    const retoElegido = document.getElementById("retoElegido");
    const campoTexto = document.getElementById("textoUsuario");

    if (retoElegido) {
        retoElegido.innerText = "";
    }

    if (campoTexto) {
        campoTexto.value = "";
    }

    try {
        window.localStorage.removeItem(CLAVE_RETO_ACTIVO);
        window.localStorage.removeItem(CLAVE_TEXTO_JUEGO);
    } catch (error) {
        return;
    }

}

/* Lee en voz alta el texto escrito por el usuario dentro del segundo reto. */
function escucharTexto() {

    let texto = document.getElementById("textoUsuario").value;

    let mensaje = new SpeechSynthesisUtterance(texto);

    mensaje.lang = "es-ES";

    window.speechSynthesis.cancel();

    window.speechSynthesis.speak(mensaje);

}

/* Carga automáticamente la primera pregunta cuando la página termina de abrirse. */
window.addEventListener("load", inicializarJuegosConPersistencia);

