let tamanoTextoGlobal=16,locucionActiva=null,lecturaPausada=false,bloqueEnLectura=null;
let audioPasosHistoria=null,audioNarracionParrafo1=null,audioNarracionParrafo2=null,audioNarracionParrafo3=null,audioNarracionParrafo4=null,audioNadiaDialogo1=null,audioNadiaDialogo2=null,audioNadiaDialogo3=null,audioArbolDialogo1=null,audioArbolDialogo2=null,audioArbolDialogo3=null,audioNarradorCapituloDosUno=null,audioNarradorCapituloDosDos=null,audioCascadaCapituloDosUno=null,audioCascadaCapituloDosDos=null,audioNadiaCapituloDosUno=null,audioNarradorCapituloDosTres=null,audioAmbienteCascadaCapituloDos=null,audioPasosCapituloDos=null,audioHistoriaCapituloTresUno=null,audioHistoriaCapituloTresDos=null,audioHistoriaCapituloTresTres=null,audioGirasolCapituloTresUno=null,audioGirasolCapituloTresDos=null,audioNadiaCapituloTresUno=null,audioPasosCapituloTres=null,audioFinCapituloTres=null,audioHistoriaCapituloCuatroUno=null,audioHistoriaCapituloCuatroDos=null,audioHistoriaCapituloCuatroTres=null,audioHistoriaCapituloCuatroCuatro=null,audioAveCapituloCuatroUno=null,audioAveCapituloCuatroDos=null,audioNadiaCapituloCuatroUno=null,audioAleteoCapituloCuatro=null,audioNarradorCapituloCincoUno=null,audioNarradorCapituloCincoDos=null,audioNarradorCapituloCincoTres=null,audioNarradorCapituloCincoCuatro=null,audioNarradorCapituloCincoCinco=null,audioNadiaCapituloCincoUno=null,audioNadiaCapituloCincoDos=null,audioArbolCapituloCincoUno=null,audioArbolCapituloCincoDos=null,audioAmbienteCapituloCinco=null;
const CLAVE_TAMANO_TEXTO="silabandoTamanoTexto",CLAVE_PROGRESO_HISTORIA="silabandoHistoriaProgreso",TAMANO_TEXTO_MINIMO=12,TAMANO_TEXTO_MAXIMO=30,TAMANO_TEXTO_POR_DEFECTO=16;
const escenaHistoria={
    activa:false,pausada:false,fase:"inactiva",rafId:null,accionMovimiento:null,duracionMovimientoTotal:0,duracionMovimientoActual:0,inicioMovimiento:0,progresoMovimiento:0,progresoMovimientoBase:0,desdeX:0,hastaX:0,actualX:0,timeoutPaso:null,esperaInicio:0,esperaRestante:0,accionEspera:null,mapaDuracionTotal:2200,mapaDuracionActual:2200,mapaInicio:0,mapaProgreso:0,mapaProgresoBase:0,mapaOrigenX:0,mapaOrigenY:0,mapaDestinoX:0,mapaDestinoY:0,llevaMapa:false,mapaAnclajeX:0,introMovimientoTerminado:false,movimientoAcercamientoTerminado:false,audioParrafo1Listo:false,audioParrafo2Listo:false,audioParrafo3Listo:false,audioParrafo4Listo:false,audioNadia1Listo:false,audioNadia2Listo:false,audioNadia3Listo:false,audioArbol1Listo:false,audioArbol2Listo:false,audioArbol3Listo:false
};
/* Las líneas anteriores concentran estados globales, claves de almacenamiento y audios compartidos del sitio. */
/* ===================================================== */
/* CONTROL GLOBAL Y ACCESIBILIDAD                       */
/* ===================================================== */
const botonesInicioEscenas=[{
    escenaId:"escena1",botonId:"botonIniciarEscena"
},{
    escenaId:"escena2",botonId:"botonIniciarEscenaDos"
},{
    escenaId:"escena3",botonId:"botonIniciarEscenaTres"
},{
    escenaId:"escena4",botonId:"botonIniciarEscenaCuatro"
},{
    escenaId:"escena5",botonId:"botonIniciarEscenaCinco"
}];
let escenaBloqueada=null;
/* Detecta qué escena mantiene el control global de la historieta. */
function obtenerEscenaBloqueante(){
    if(escenaHistoria.activa)return "escena1";
    if(estadoCapituloDos.activo)return "escena2";
    if(estadoCapituloTres.activo)return "escena3";
    if(estadoCapituloCuatro.activo)return "escena4";
    if(estadoCapituloCinco.activo)return "escena5";
    return escenaBloqueada;
}
/* Detecta si alguna escena quedó pausada para no ofrecer un reinicio engañoso. */
function obtenerEscenaPausada(){
    if(escenaHistoria.pausada)return "escena1";
    if(estadoCapituloDos.pausado)return "escena2";
    if(estadoCapituloTres.pausado)return "escena3";
    if(estadoCapituloCuatro.pausado)return "escena4";
    if(estadoCapituloCinco.pausado)return "escena5";
    return null;
}
/* Sincroniza los botones de inicio para impedir escenas simultáneas. */
function actualizarBotonesInicioEscenas(){
    const escenaActiva=obtenerEscenaBloqueante(),escenaPausada=obtenerEscenaPausada();
    botonesInicioEscenas.forEach(function(configuracion){
        const boton=document.getElementById(configuracion.botonId);
        if(!boton)return;
        if(!escenaActiva){
            boton.disabled=escenaPausada===configuracion.escenaId;
            return;
        }
        boton.disabled=configuracion.escenaId!==escenaActiva;
    });
}
/* Comprueba si una escena puede arrancar sin interferir con otra. */
function puedeIniciarEscena(escenaId){
    const escenaActiva=obtenerEscenaBloqueante();
    if(!escenaActiva||escenaActiva===escenaId)return true;
    actualizarBotonesInicioEscenas();
    return false;
}
/* Asigna el bloqueo global a la escena que acaba de iniciar. */
function bloquearInicioEscenas(escenaId){
    escenaBloqueada=escenaId;
    actualizarBotonesInicioEscenas();
}
/* Libera el bloqueo global cuando la escena termina. */
function liberarInicioEscenas(escenaId){
    if(!escenaId||escenaBloqueada===escenaId)escenaBloqueada=null;
    actualizarBotonesInicioEscenas();
}
/* Cierra cualquier escena pausada antes de arrancar otra para mantener solo una escena a la vez. */
function cerrarEscenasPausadas(escenaId){
    if(escenaId!=="escena1"&&escenaHistoria.pausada)finalizarEscenaHistoria();
    if(escenaId!=="escena2"&&estadoCapituloDos.pausado)finalizarCapituloDos();
    if(escenaId!=="escena3"&&estadoCapituloTres.pausado)finalizarCapituloTres();
    if(escenaId!=="escena4"&&estadoCapituloCuatro.pausado)finalizarCapituloCuatro();
    if(escenaId!=="escena5"&&estadoCapituloCinco.pausado)finalizarCapituloCinco();
}
/* Recupera del navegador el registro de capítulos ya completados. */
function obtenerProgresoHistoriaGuardado(){
    try{
        const valor=window.localStorage.getItem(CLAVE_PROGRESO_HISTORIA),progreso=valor?JSON.parse(valor):{};
        return progreso&&typeof progreso==="object"?progreso:{};
    }
    catch(error){
        return {};
    }
}
/* Guarda el estado de avance de la página de historia para futuras visitas. */
function guardarProgresoHistoria(progreso){
    try{
        window.localStorage.setItem(CLAVE_PROGRESO_HISTORIA,JSON.stringify(progreso));
    }
    catch(error){
        return;
    }
}
/* Marca un capítulo como completado cuando terminó su secuencia completa. */
function marcarCapituloHistoriaComoCompletado(escenaId){
    const progreso=obtenerProgresoHistoriaGuardado();
    progreso[escenaId]=true;
    guardarProgresoHistoria(progreso);
    actualizarIndicadoresProgresoHistoria();
}
/* Refleja visualmente qué capítulos ya fueron completados para poder repetirlos. */
function actualizarIndicadoresProgresoHistoria(){
    const progreso=obtenerProgresoHistoriaGuardado();
    botonesInicioEscenas.forEach(function(configuracion){
        const boton=document.getElementById(configuracion.botonId);
        if(!boton)return;
        const completado=!!progreso[configuracion.escenaId];
        boton.classList.toggle("escena-completada",completado);
        boton.textContent=completado?"Repetir escena (completada)":"Iniciar escena";
        boton.title=completado?"Escena completada. Puedes volver a reproducirla.":"Iniciar escena";
        boton.setAttribute("aria-label",boton.textContent);
    });
}
/* Recupera de forma segura el texto guardado para el panel de API. */
function leerDatoGuardadoApi(clave){
    try{
        return window.localStorage.getItem(clave);
    }
    catch(error){
        return null;
    }
}
/* Interpreta el progreso del cuestionario guardado en el navegador. */
function obtenerProgresoJuegoApi(){
    try{
        const valorGuardado=window.localStorage.getItem("silabandoJuego1Progreso"),progreso=valorGuardado?JSON.parse(valorGuardado):null;
        if(!progreso||typeof progreso!=="object")return{
            indice:0,estado:"en-progreso"
        };
        return{
            indice:Number.isInteger(progreso.indice)?progreso.indice:0,estado:typeof progreso.estado==="string"?progreso.estado:"en-progreso"
        };
    }
    catch(error){
        return{
            indice:0,estado:"en-progreso"
        };
    }
}
/* Dibuja el resumen del API con el avance y las preferencias guardadas del sitio. */
function renderizarPanelApi(){
    const panel=document.getElementById("panel-api-progreso");
    if(!panel)return;
    const tamanoElemento=document.getElementById("api-tamano-texto"),juegoElemento=document.getElementById("api-juego-estado"),actividadRetoElemento=document.getElementById("api-actividad-reto"),actividadTextoElemento=document.getElementById("api-actividad-texto"),contadorHistoriaElemento=document.getElementById("api-historia-contador"),listaHistoriaElemento=document.getElementById("api-historia-lista"),retoGuardado=leerDatoGuardadoApi("silabandoJuego2Reto"),textoGuardado=leerDatoGuardadoApi("silabandoJuego2Texto"),progresoJuego=obtenerProgresoJuegoApi(),progresoHistoria=obtenerProgresoHistoriaGuardado(),capitulos=[{
        id:"escena1",nombre:"Capítulo 1: El nuevo árbol de la historia"
    },{
        id:"escena2",nombre:"Capítulo 2: La Gran Cascada"
    },{
        id:"escena3",nombre:"Capítulo 3: El Girasol del Páramo"
    },{
        id:"escena4",nombre:"Capítulo 4: El Ave del Conocimiento"
    },{
        id:"escena5",nombre:"Final: El Renacer del Guardián del Bosque"
    }];
    if(tamanoElemento)tamanoElemento.textContent="Tamaño actual guardado: "+tamanoTextoGlobal+" px.";
    if(juegoElemento){
        let mensajeJuego="Aún no has iniciado el cuestionario.";
        if(progresoJuego.estado==="ganaste")mensajeJuego="Cuestionario completado con éxito.";
        else if(progresoJuego.estado==="perdiste")mensajeJuego="Hay un intento pendiente por reiniciar.";
        else if(progresoJuego.indice>0)mensajeJuego="Vas por la pregunta "+Math.min(progresoJuego.indice+1,5)+" de 5.";
        juegoElemento.textContent=mensajeJuego;
    }
    if(actividadRetoElemento||actividadTextoElemento){
        const tieneTexto=!!textoGuardado&&textoGuardado.trim().length>0,mensajeReto=retoGuardado?"Reto escogido: "+retoGuardado+".":"Reto escogido: Ninguno.",mensajeTexto=tieneTexto?"Hay contenido guardado.":"No hay contenido guardado.";
        if(actividadRetoElemento)actividadRetoElemento.textContent=mensajeReto;
        if(actividadTextoElemento)actividadTextoElemento.textContent=mensajeTexto;
    }
    if(contadorHistoriaElemento){
        const totalCompletados=capitulos.filter(function(capitulo){
            return !!progresoHistoria[capitulo.id];
        }).length;
        contadorHistoriaElemento.textContent=totalCompletados+" de "+capitulos.length+" escenas completadas.";
    }
    if(listaHistoriaElemento){
        listaHistoriaElemento.innerHTML="";
        capitulos.forEach(function(capitulo){
            const elemento=document.createElement("li"),nombre=document.createElement("span"),estado=document.createElement("span"),completado=!!progresoHistoria[capitulo.id];
            nombre.textContent=capitulo.nombre;
            estado.textContent=completado?"Completada":"Pendiente";
            estado.className="api-estado "+(completado?"api-estado--listo":"api-estado--pendiente");
            elemento.appendChild(nombre);
            elemento.appendChild(estado);
            listaHistoriaElemento.appendChild(elemento);
        });
    }
}
/* Devuelve el contenedor principal usado por los ajustes de accesibilidad. */
function obtenerContenedorPrincipal(){
    return document.querySelector(".contenido")||document.body;
}
/* Ajusta el tamaño dentro del rango permitido y actualiza el contenido visible. */
function aplicarTamanoTexto(tamano){
    tamanoTextoGlobal=Math.max(TAMANO_TEXTO_MINIMO,Math.min(TAMANO_TEXTO_MAXIMO,tamano));
    obtenerContenedorPrincipal().style.fontSize=tamanoTextoGlobal+"px";
    if(document.getElementById("panel-api-progreso"))renderizarPanelApi();
}
/* Guarda el tamaño actual para recuperarlo en cualquier página del sitio. */
function guardarTamanoTexto(){
    try{
        window.localStorage.setItem(CLAVE_TAMANO_TEXTO,String(tamanoTextoGlobal));
    }
    catch(error){
        return;
    }
}
/* Recupera el tamaño elegido previamente si el navegador lo conserva disponible. */
function aplicarPreferenciasAccesibilidadGuardadas(){
    let tamanoGuardado=TAMANO_TEXTO_POR_DEFECTO;
    try{
        const valorGuardado=window.localStorage.getItem(CLAVE_TAMANO_TEXTO),numeroGuardado=valorGuardado?parseInt(valorGuardado,10):NaN;
        if(!Number.isNaN(numeroGuardado))tamanoGuardado=numeroGuardado;
    }
    catch(error){
        tamanoGuardado=TAMANO_TEXTO_POR_DEFECTO;
    }
    aplicarTamanoTexto(tamanoGuardado);
}
/* Aumenta el tamaño de letra del contenido principal. */
function aumentarTexto(){
    aplicarTamanoTexto(tamanoTextoGlobal+2);
    guardarTamanoTexto();
}
/* Reduce el tamaño de letra sin bajar del mínimo definido. */
function disminuirTexto(){
    aplicarTamanoTexto(tamanoTextoGlobal-2);
    guardarTamanoTexto();
}
/* Restablece el tamaño del texto y elimina esa preferencia guardada. */
function restablecerTexto(){
    aplicarTamanoTexto(TAMANO_TEXTO_POR_DEFECTO);
    try{
        window.localStorage.removeItem(CLAVE_TAMANO_TEXTO);
    }
    catch(error){
        return;
    }
}
/* Borra todas las preferencias y avances guardados para devolver el sitio a su estado inicial. */
function reiniciarProgresoSitio(){
    /* Pide confirmación antes de eliminar toda la información guardada del sitio. */
    if(!window.confirm("¿Deseas borrar todo el progreso guardado del sitio?"))return;
    try{
        /* Reúne las claves guardadas por accesibilidad, juegos e historia para limpiarlas juntas. */
        [CLAVE_TAMANO_TEXTO,CLAVE_PROGRESO_HISTORIA,"silabandoJuego1Progreso","silabandoJuego2Reto","silabandoJuego2Texto"].forEach(function(clave){
            window.localStorage.removeItem(clave);
        });
    }
    catch(error){
        return;
    }
    /* Restablece la interfaz visible del API después de borrar el progreso guardado. */
    aplicarTamanoTexto(TAMANO_TEXTO_POR_DEFECTO);
    actualizarIndicadoresProgresoHistoria();
    renderizarPanelApi();
}
/* Lee en voz alta el contenido textual del bloque solicitado. */
function leerTexto(idBloque){
    if(!("speechSynthesis"in window))return;
    const contenedor=document.getElementById(idBloque);
    if(!contenedor)return;
    const fragmentos=contenedor.querySelectorAll("h2, h3, p, li");
    let texto="";
    fragmentos.forEach(function(fragmento){
        texto+=fragmento.innerText.trim()+" ";
    });
    if(!texto.trim())return;
    if(bloqueEnLectura&&bloqueEnLectura!==idBloque)restablecerBotonPausa(bloqueEnLectura);
    window.speechSynthesis.cancel();
    locucionActiva=new SpeechSynthesisUtterance(texto.trim());
    locucionActiva.lang="es-ES";
    bloqueEnLectura=idBloque;
    lecturaPausada=false;
    locucionActiva.onend=function(){
        restablecerBotonPausa(idBloque);
        lecturaPausada=false;
        bloqueEnLectura=null;
    };
    window.speechSynthesis.speak(locucionActiva);
    restablecerBotonPausa(idBloque);
}
/* Pausa o reanuda la lectura por voz del bloque activo. */
function pausarTexto(idBloque){
    if(!("speechSynthesis"in window)||bloqueEnLectura!==idBloque)return;
    const boton=document.getElementById("botonPausa-"+idBloque);
    if(!boton)return;
    if(lecturaPausada){
        window.speechSynthesis.resume();
        lecturaPausada=false;
        boton.textContent="⏸ Pausar";
    }
    else{
        window.speechSynthesis.pause();
        lecturaPausada=true;
        boton.textContent="▶ Reanudar";
    }
}
/* Devuelve el texto del botón de pausa a su estado inicial. */
function restablecerBotonPausa(idBloque){
    const boton=document.getElementById("botonPausa-"+idBloque);
    if(boton)boton.textContent="⏸ Pausar";
}
/* Inserta el mapa en la escena 1 cuando todavía no existe en el DOM. */
function prepararMapaHistoria(){
    const mapa=document.getElementById("mapa-escena");
    if(!mapa||mapa.dataset.mapaActualizado==="true")return;
    mapa.innerHTML='<img class="mapa-svg" src="img/mapa.svg" alt="Mapa pequeño que aparece frente al árbol">';
    mapa.dataset.mapaActualizado="true";
}
/* Clona el SVG base de Nadia para reutilizarlo en el capítulo 2. */
function prepararNadiaCapituloDos(){
    const origen=document.querySelector("#nadia-escena .nadia-svg"),destino=document.getElementById("nadia-escena-dos");
    if(!origen||!destino||destino.dataset.nadiaPreparada==="true")return;
    const clon=origen.cloneNode(true);
    clon.classList.add("nadia-svg-capitulo-dos");
    destino.insertBefore(clon,destino.firstChild);
    destino.dataset.nadiaPreparada="true";
}
/* Crea y conecta los audios que controlan la narración de la escena 1. */
function prepararAudiosHistoria(){
    if(!audioPasosHistoria){
        audioPasosHistoria=new Audio("audio/caminando.mp3");
        audioPasosHistoria.loop=true;
        audioPasosHistoria.volume=.18;
    }
    if(!audioNarracionParrafo1){
        audioNarracionParrafo1=new Audio("audio/parrafo1.mp3");
        audioNarracionParrafo1.preload="auto";
        audioNarracionParrafo1.addEventListener("ended",function(){
            escenaHistoria.audioParrafo1Listo=true;
            if(escenaHistoria.fase==="intro-caminar"){
                mostrarDialogoHistoria("narrador","Narrador","Nadia esperaba escuchar el canto de los jilgueros y el crujir de las ramas saludando al viento, pero al cruzar el viejo sendero de piedra, se detuvo en seco. Aquel lugar, que en sus recuerdos estallaba en mil tonalidades de verde y vida, ahora lucía como una fotografía vieja y olvidada. El color se había escapado de las hojas y un silencio pesado, casi triste, lo envolvía todo.");
                iniciarMovimientoHistoria("intro-caminar",escenaHistoria.actualX,escenaHistoria.actualX+90,6500,completarCaminoInicialHistoria);
                reproducirAudioNarracionParrafo2();
            }
        });
    }
    if(!audioNarracionParrafo2){
        audioNarracionParrafo2=new Audio("audio/parrafo2.mp3");
        audioNarracionParrafo2.preload="auto";
        audioNarracionParrafo2.addEventListener("ended",function(){
            escenaHistoria.audioParrafo2Listo=true;
            if(escenaHistoria.introMovimientoTerminado)continuarDespuesDeIntroHistoria();
        });
    }
    if(!audioNarracionParrafo3){
        audioNarracionParrafo3=new Audio("audio/parrafo3.mp3");
        audioNarracionParrafo3.preload="auto";
        audioNarracionParrafo3.addEventListener("ended",function(){
            escenaHistoria.audioParrafo3Listo=true;
            if(escenaHistoria.fase==="narrador-parrafo3")continuarTrasParrafo3Historia();
        });
    }
    if(!audioNarracionParrafo4){
        audioNarracionParrafo4=new Audio("audio/parrafo4.mp3");
        audioNarracionParrafo4.preload="auto";
        audioNarracionParrafo4.addEventListener("ended",function(){
            escenaHistoria.audioParrafo4Listo=true;
            if(escenaHistoria.movimientoAcercamientoTerminado)continuarTrasParrafo4Historia();
        });
    }
    if(!audioNadiaDialogo1){
        audioNadiaDialogo1=new Audio("audio/nadia1.mp3");
        audioNadiaDialogo1.preload="auto";
        audioNadiaDialogo1.addEventListener("ended",function(){
            escenaHistoria.audioNadia1Listo=true;
            if(escenaHistoria.fase==="dialogo-nadia-inicial")continuarTrasDialogoNadiaHistoria();
        });
    }
    if(!audioNadiaDialogo2){
        audioNadiaDialogo2=new Audio("audio/nadia2.mp3");
        audioNadiaDialogo2.preload="auto";
        audioNadiaDialogo2.addEventListener("ended",function(){
            escenaHistoria.audioNadia2Listo=true;
            if(escenaHistoria.fase==="dialogo-nadia-final")continuarTrasDialogoNadiaFinalHistoria();
        });
    }
    if(!audioNadiaDialogo3){
        audioNadiaDialogo3=new Audio("audio/nadia3.mp3");
        audioNadiaDialogo3.preload="auto";
        audioNadiaDialogo3.addEventListener("ended",function(){
            escenaHistoria.audioNadia3Listo=true;
            if(escenaHistoria.fase==="dialogo-nadia-cierre")continuarTrasDialogoNadiaCierreHistoria();
        });
    }
    if(!audioArbolDialogo1){
        audioArbolDialogo1=new Audio("audio/arbol1.mp3");
        audioArbolDialogo1.preload="auto";
        audioArbolDialogo1.addEventListener("ended",function(){
            escenaHistoria.audioArbol1Listo=true;
            if(escenaHistoria.fase==="dialogo-arbol-inicial")continuarTrasAudioArbolHistoria();
        });
    }
    if(!audioArbolDialogo2){
        audioArbolDialogo2=new Audio("audio/arbol2.mp3");
        audioArbolDialogo2.preload="auto";
        audioArbolDialogo2.addEventListener("ended",function(){
            escenaHistoria.audioArbol2Listo=true;
            if(escenaHistoria.fase==="dialogo-arbol-esencia")continuarTrasDialogoArbol2Historia();
        });
    }
    if(!audioArbolDialogo3){
        audioArbolDialogo3=new Audio("audio/arbol3.mp3");
        audioArbolDialogo3.preload="auto";
        audioArbolDialogo3.addEventListener("ended",function(){
            escenaHistoria.audioArbol3Listo=true;
            if(escenaHistoria.fase==="dialogo-arbol-mapa")continuarTrasDialogoArbol3Historia();
        });
    }
}
/* Reproduce un audio y permite manejar fallos de reproducción. */
function reproducirAudio(audio,onError){
    if(!audio)return;
    const promesa=audio.play();
    if(promesa&&typeof promesa.catch==="function")promesa.catch(function(){
        if(typeof onError==="function")onError();
        return null;
    });
}
/* Pausa un audio solo si realmente está sonando. */
function pausarAudio(audio){
    if(audio&&!audio.paused)audio.pause();
}
/* Detiene un audio y lo devuelve al inicio. */
function detenerAudio(audio){
    if(!audio)return;
    audio.pause();
    audio.currentTime=0;
}
/* Limpia la espera vinculada al fin de un audio para evitar avances duplicados o rezagados. */
function limpiarEsperaAudio(estado){
    if(!estado||!estado.esperaAudioCleanup)return;
    estado.esperaAudioCleanup();
    estado.esperaAudioCleanup=null;
}
/* Avanza cuando el audio termina realmente y conserva un respaldo por si el evento no llega. */
function esperarFinAudioReal(estado,registrarTemporizador,nombreBase,audio,retraso,accion,duracionFallback){
    limpiarEsperaAudio(estado);
    let completado=false;
    const finalizar=function(){
        if(completado)return;
        completado=true;
        if(audio)audio.removeEventListener("ended",finalizar);
        estado.esperaAudioCleanup=null;
        accion();
    };
    if(audio)audio.addEventListener("ended",finalizar);
    estado.esperaAudioCleanup=function(){
        completado=true;
        if(audio)audio.removeEventListener("ended",finalizar);
    };
    const base=audio&&Number.isFinite(audio.duration)&&audio.duration>0?Math.round(audio.duration*1000)+250:(duracionFallback||0)+1200;
    registrarTemporizador(nombreBase,base+(retraso||0),finalizar);
}
/* Activa el efecto de pasos de la escena 1. */
function reproducirPasosHistoria(){
    prepararAudiosHistoria();
    reproducirAudio(audioPasosHistoria);
}
/* Detiene el efecto de pasos de la escena 1. */
function detenerPasosHistoria(){
    detenerAudio(audioPasosHistoria);
}
/* Reproduce uno de los fragmentos narrados de la escena 1. */
function reproducirAudioNarracionParrafo1(){
    prepararAudiosHistoria();
    escenaHistoria.audioParrafo1Listo=false;
    detenerAudio(audioNarracionParrafo1);
    reproducirAudio(audioNarracionParrafo1,function(){
        escenaHistoria.audioParrafo1Listo=true;
    });
}
/* Reproduce uno de los fragmentos narrados de la escena 1. */
function reproducirAudioNarracionParrafo2(){
    prepararAudiosHistoria();
    escenaHistoria.audioParrafo2Listo=false;
    detenerAudio(audioNarracionParrafo2);
    reproducirAudio(audioNarracionParrafo2,function(){
        escenaHistoria.audioParrafo2Listo=true;
        if(escenaHistoria.introMovimientoTerminado)continuarDespuesDeIntroHistoria();
    });
}
/* Reproduce uno de los fragmentos narrados de la escena 1. */
function reproducirAudioNarracionParrafo3(){
    prepararAudiosHistoria();
    escenaHistoria.audioParrafo3Listo=false;
    detenerAudio(audioNarracionParrafo3);
    reproducirAudio(audioNarracionParrafo3,function(){
        escenaHistoria.audioParrafo3Listo=true;
        if(escenaHistoria.fase==="narrador-parrafo3")continuarTrasParrafo3Historia();
    });
}
/* Reproduce uno de los fragmentos narrados de la escena 1. */
function reproducirAudioNarracionParrafo4(){
    prepararAudiosHistoria();
    escenaHistoria.audioParrafo4Listo=false;
    detenerAudio(audioNarracionParrafo4);
    reproducirAudio(audioNarracionParrafo4,function(){
        escenaHistoria.audioParrafo4Listo=true;
        if(escenaHistoria.movimientoAcercamientoTerminado)continuarTrasParrafo4Historia();
    });
}
/* Reproduce una línea de diálogo de Nadia en la escena 1. */
function reproducirAudioNadia1(){
    prepararAudiosHistoria();
    escenaHistoria.audioNadia1Listo=false;
    detenerAudio(audioNadiaDialogo1);
    reproducirAudio(audioNadiaDialogo1,function(){
        escenaHistoria.audioNadia1Listo=true;
        if(escenaHistoria.fase==="dialogo-nadia-inicial")continuarTrasDialogoNadiaHistoria();
    });
}
/* Reproduce una línea de diálogo de Nadia en la escena 1. */
function reproducirAudioNadia2(){
    prepararAudiosHistoria();
    escenaHistoria.audioNadia2Listo=false;
    detenerAudio(audioNadiaDialogo2);
    reproducirAudio(audioNadiaDialogo2,function(){
        escenaHistoria.audioNadia2Listo=true;
        if(escenaHistoria.fase==="dialogo-nadia-final")continuarTrasDialogoNadiaFinalHistoria();
    });
}
/* Reproduce una línea de diálogo de Nadia en la escena 1. */
function reproducirAudioNadia3(){
    prepararAudiosHistoria();
    escenaHistoria.audioNadia3Listo=false;
    detenerAudio(audioNadiaDialogo3);
    reproducirAudio(audioNadiaDialogo3,function(){
        escenaHistoria.audioNadia3Listo=true;
        if(escenaHistoria.fase==="dialogo-nadia-cierre")continuarTrasDialogoNadiaCierreHistoria();
    });
}
/* Reproduce una línea de diálogo del árbol en la escena 1. */
function reproducirAudioArbol1(){
    prepararAudiosHistoria();
    escenaHistoria.audioArbol1Listo=false;
    detenerAudio(audioArbolDialogo1);
    reproducirAudio(audioArbolDialogo1,function(){
        escenaHistoria.audioArbol1Listo=true;
        if(escenaHistoria.fase==="dialogo-arbol-inicial")continuarTrasAudioArbolHistoria();
    });
}
/* Reproduce una línea de diálogo del árbol en la escena 1. */
function reproducirAudioArbol2(){
    prepararAudiosHistoria();
    escenaHistoria.audioArbol2Listo=false;
    detenerAudio(audioArbolDialogo2);
    reproducirAudio(audioArbolDialogo2,function(){
        escenaHistoria.audioArbol2Listo=true;
        if(escenaHistoria.fase==="dialogo-arbol-esencia")continuarTrasDialogoArbol2Historia();
    });
}
/* Reproduce una línea de diálogo del árbol en la escena 1. */
function reproducirAudioArbol3(){
    prepararAudiosHistoria();
    escenaHistoria.audioArbol3Listo=false;
    detenerAudio(audioArbolDialogo3);
    reproducirAudio(audioArbolDialogo3,function(){
        escenaHistoria.audioArbol3Listo=true;
        if(escenaHistoria.fase==="dialogo-arbol-mapa")continuarTrasDialogoArbol3Historia();
    });
}
/* ===================================================== */
/* ESCENA 1: INTRODUCCION DEL BOSQUE                    */
/* ===================================================== */
/* Reúne los nodos principales que usa la escena 1. */
function obtenerElementosEscenaHistoria(){
    const escena=document.getElementById("escena1");
    return{
        escena:escena,visor:document.getElementById("visor1"),nadia:document.getElementById("nadia-escena"),arbol:escena?escena.querySelector(".arbol-escena"):null,mapa:document.getElementById("mapa-escena"),dialogo:document.getElementById("dialogo-historia"),dialogoPersonaje:document.getElementById("dialogo-personaje"),dialogoTexto:document.getElementById("dialogo-texto"),botonInicio:document.getElementById("botonIniciarEscena"),botonPausa:document.getElementById("botonPausaEscena")
    };
}
/* Muestra el diálogo de la escena 1 con el texto y el personaje indicados. */
function mostrarDialogoHistoria(tipo,personaje,texto){
    const e=obtenerElementosEscenaHistoria();
    if(!e.dialogo||!e.dialogoPersonaje||!e.dialogoTexto)return;
    e.dialogo.classList.remove("dialogo-oculto","dialogo-narrador","dialogo-nadia","dialogo-arbol");
    e.dialogo.classList.add("dialogo-visible","dialogo-"+tipo);
    e.dialogoPersonaje.textContent=personaje;
    e.dialogoTexto.textContent=texto;
    posicionarDialogoHistoria(tipo);
}
/* Oculta el cuadro de diálogo de la escena 1. */
function ocultarDialogoHistoria(){
    const e=obtenerElementosEscenaHistoria();
    if(!e.dialogo)return;
    e.dialogo.classList.remove("dialogo-visible","dialogo-narrador","dialogo-nadia","dialogo-arbol","dialogo-debajo");
    e.dialogo.classList.add("dialogo-oculto");
    e.dialogo.style.left="";
    e.dialogo.style.top="";
    e.dialogo.style.right="";
    e.dialogo.style.bottom="";
    e.dialogo.style.width="";
}
/* Calcula la mejor posición del diálogo dentro del visor de la escena 1. */
function posicionarDialogoHistoria(tipo){
    const e=obtenerElementosEscenaHistoria();
    if(!e.dialogo||!e.visor)return;
    if(tipo==="narrador"){
        e.dialogo.classList.remove("dialogo-debajo");
        e.dialogo.style.left="";
        e.dialogo.style.right="";
        e.dialogo.style.top="";
        e.dialogo.style.bottom="";
        e.dialogo.style.width="";
        e.dialogo.style.setProperty("--punta-x","34px");
        return;
    }
    const objetivo=tipo==="nadia"?e.nadia:e.arbol;
    if(!objetivo)return;
    const visorRect=e.visor.getBoundingClientRect(),objetivoRect=objetivo.getBoundingClientRect(),margen=16,ancho=Math.min(560,Math.max(300,visorRect.width-32)),centro=(objetivoRect.left-visorRect.left)+(objetivoRect.width/2);
    let left=tipo==="nadia"?margen:visorRect.width-ancho-margen;
    left=Math.min(Math.max(margen,left),visorRect.width-ancho-margen);
    e.dialogo.style.width=ancho+"px";
    e.dialogo.style.left=left+"px";
    e.dialogo.style.right="auto";
    e.dialogo.style.bottom="auto";
    e.dialogo.classList.remove("dialogo-debajo");
    e.dialogo.style.top="18px";
    const alto=e.dialogo.offsetHeight,topObjetivo=objetivoRect.top-visorRect.top,bottomObjetivo=objetivoRect.bottom-visorRect.top,espacioArriba=topObjetivo-18,espacioAbajo=visorRect.height-bottomObjetivo-16,usarDebajo=alto+22>espacioArriba&&espacioAbajo>alto+18;
    if(usarDebajo){
        e.dialogo.classList.add("dialogo-debajo");
        e.dialogo.style.top=Math.min(visorRect.height-alto-10,bottomObjetivo+14)+"px";
    }
    else{
        e.dialogo.classList.remove("dialogo-debajo");
        e.dialogo.style.top=Math.max(12,Math.min(18,topObjetivo-alto-18))+"px";
    }
    const punta=Math.min(ancho-26,Math.max(22,centro-left-12));
    e.dialogo.style.setProperty("--punta-x",punta+"px");
}
/* Limpia clases, posiciones y audios de la escena 1. */
function reiniciarVisualesHistoria(){
    const e=obtenerElementosEscenaHistoria();
    if(e.escena)e.escena.classList.remove("escena-en-movimiento","escena-pausada");
    if(e.nadia){
        e.nadia.classList.remove("nadia-caminando","nadia-celebrando","nadia-saltando","nadia-pose-final");
        e.nadia.style.transform="translateX(0px)";
        e.nadia.style.setProperty("--nadia-x","0px");
    }
    if(e.arbol){
        e.arbol.classList.remove("arbol-visible");
        e.arbol.classList.add("arbol-oculto");
    }
    if(e.mapa){
        e.mapa.classList.remove("mapa-visible","mapa-volando","mapa-pausado");
        e.mapa.style.transform="translate(0px, 0px)";
    }
    ocultarDialogoHistoria();
    detenerPasosHistoria();
    detenerAudio(audioNarracionParrafo1);
    detenerAudio(audioNarracionParrafo2);
    detenerAudio(audioNarracionParrafo3);
    detenerAudio(audioNarracionParrafo4);
    detenerAudio(audioNadiaDialogo1);
    detenerAudio(audioNadiaDialogo2);
    detenerAudio(audioNadiaDialogo3);
    detenerAudio(audioArbolDialogo1);
    detenerAudio(audioArbolDialogo2);
    detenerAudio(audioArbolDialogo3);
}
/* Restablece el estado interno de la escena 1 para empezar desde cero. */
function reiniciarEstadoEscenaHistoria(){
    cancelAnimationFrame(escenaHistoria.rafId);
    clearTimeout(escenaHistoria.timeoutPaso);
    Object.assign(escenaHistoria,{
        activa:false,pausada:false,fase:"inactiva",rafId:null,accionMovimiento:null,duracionMovimientoTotal:0,duracionMovimientoActual:0,inicioMovimiento:0,progresoMovimiento:0,progresoMovimientoBase:0,desdeX:0,hastaX:0,actualX:0,timeoutPaso:null,esperaInicio:0,esperaRestante:0,accionEspera:null,mapaDuracionActual:escenaHistoria.mapaDuracionTotal,mapaInicio:0,mapaProgreso:0,mapaProgresoBase:0,mapaOrigenX:0,mapaOrigenY:0,mapaDestinoX:0,mapaDestinoY:0,llevaMapa:false,mapaAnclajeX:0,introMovimientoTerminado:false,movimientoAcercamientoTerminado:false,audioParrafo1Listo:false,audioParrafo2Listo:false,audioParrafo3Listo:false,audioParrafo4Listo:false,audioNadia1Listo:false,audioNadia2Listo:false,audioNadia3Listo:false,audioArbol1Listo:false,audioArbol2Listo:false,audioArbol3Listo:false
    });
}
/* Arranca la escena 1 y prepara sus controles, audio y narración inicial. */
function iniciarEscenaHistoria(){
    prepararMapaHistoria();
    prepararAudiosHistoria();
    const e=obtenerElementosEscenaHistoria();
    cerrarEscenasPausadas("escena1");
    if(!e.escena||!e.visor||!e.nadia||!e.arbol||!e.mapa||escenaHistoria.activa||escenaHistoria.pausada||!puedeIniciarEscena("escena1"))return;
    reiniciarEstadoEscenaHistoria();
    reiniciarVisualesHistoria();
    bloquearInicioEscenas("escena1");
    if(e.botonInicio)e.botonInicio.disabled=true;
    if(e.botonPausa){
        e.botonPausa.disabled=false;
        e.botonPausa.textContent="⏸ Pausar";
    }
    mostrarDialogoHistoria("narrador","Narrador","Había una vez una joven llamada Nadia, cuyo corazón siempre perteneció a la naturaleza. Tras muchos años de ausencia, decidió regresar al rincón más especial de su infancia: aquel bosque encantado donde corría de la mano de su padre entre árboles gigantes y alfombras de musgo.");
    reproducirAudioNarracionParrafo1();
    iniciarMovimientoHistoria("intro-caminar",0,220,22000,completarCaminoInicialHistoria);
}
/* Configura un nuevo desplazamiento de Nadia dentro de la escena 1. */
function iniciarMovimientoHistoria(fase,desdeX,hastaX,duracion,accionFinal){
    const e=obtenerElementosEscenaHistoria();
    if(!e.nadia){
        finalizarEscenaHistoria();
        return;
    }
    cancelAnimationFrame(escenaHistoria.rafId);
    escenaHistoria.activa=true;
    escenaHistoria.pausada=false;
    escenaHistoria.fase=fase;
    escenaHistoria.accionMovimiento=accionFinal||null;
    escenaHistoria.duracionMovimientoTotal=duracion;
    escenaHistoria.duracionMovimientoActual=duracion;
    escenaHistoria.inicioMovimiento=performance.now();
    escenaHistoria.progresoMovimiento=0;
    escenaHistoria.progresoMovimientoBase=0;
    escenaHistoria.desdeX=desdeX;
    escenaHistoria.hastaX=hastaX;
    escenaHistoria.actualX=desdeX;
    if(fase==="intro-caminar"||fase==="acercarse-arbol"||fase==="salir-bosque"){
        e.nadia.classList.add("nadia-caminando");
        reproducirPasosHistoria();
    }
    actualizarPosicionNadiaHistoria(desdeX);
    escenaHistoria.rafId=requestAnimationFrame(animarMovimientoHistoria);
}
/* Mueve a Nadia y reajusta los elementos ligados a su posición. */
function actualizarPosicionNadiaHistoria(x){
    const e=obtenerElementosEscenaHistoria();
    if(!e.nadia)return;
    e.nadia.style.transform="translateX("+x+"px)";
    e.nadia.style.setProperty("--nadia-x",x+"px");
    if(escenaHistoria.llevaMapa&&e.mapa){
        const d=x-escenaHistoria.mapaAnclajeX;
        e.mapa.style.transform="translate("+(escenaHistoria.mapaDestinoX+d)+"px, "+escenaHistoria.mapaDestinoY+"px)";
    }
    if(e.dialogo&&e.dialogo.classList.contains("dialogo-visible")&&e.dialogo.classList.contains("dialogo-nadia"))posicionarDialogoHistoria("nadia");
}
/* Anima cuadro a cuadro el movimiento activo de la escena 1. */
function animarMovimientoHistoria(){
    if(!escenaHistoria.activa||escenaHistoria.pausada)return;
    const ahora=performance.now(),trans=ahora-escenaHistoria.inicioMovimiento,av=Math.min(trans/escenaHistoria.duracionMovimientoActual,1);
    escenaHistoria.progresoMovimiento=escenaHistoria.progresoMovimientoBase+(av*(1-escenaHistoria.progresoMovimientoBase));
    const x=escenaHistoria.desdeX+((escenaHistoria.hastaX-escenaHistoria.desdeX)*escenaHistoria.progresoMovimiento);
    escenaHistoria.actualX=x;
    actualizarPosicionNadiaHistoria(x);
    if(escenaHistoria.progresoMovimiento<1){
        escenaHistoria.rafId=requestAnimationFrame(animarMovimientoHistoria);
        return;
    }
    const accion=escenaHistoria.accionMovimiento;
    escenaHistoria.accionMovimiento=null;
    escenaHistoria.rafId=null;
    if(typeof accion==="function")accion();
}
/* Marca el final del recorrido inicial antes de seguir con el diálogo. */
function completarCaminoInicialHistoria(){
    escenaHistoria.introMovimientoTerminado=true;
    if(!escenaHistoria.audioParrafo2Listo)return;
    continuarDespuesDeIntroHistoria();
}
/* Avanza al siguiente momento cuando narración y movimiento ya terminaron. */
function continuarDespuesDeIntroHistoria(){
    if(!escenaHistoria.introMovimientoTerminado||!escenaHistoria.audioParrafo2Listo)return;
    const e=obtenerElementosEscenaHistoria();
    if(e.nadia)e.nadia.classList.remove("nadia-caminando");
    detenerPasosHistoria();
    mostrarDialogoHistoria("nadia","Nadia","¿Qué pasó aquí? Todo está tan apagado… ¡Es como si el bosque estuviera muriendo!");
    reproducirAudioNadia1();
    escenaHistoria.fase="dialogo-nadia-inicial";
    escenaHistoria.activa=true;
    if(escenaHistoria.audioNadia1Listo)continuarTrasDialogoNadiaHistoria();
}
/* Continúa la escena 1 después del primer diálogo de Nadia. */
function continuarTrasDialogoNadiaHistoria(){
    if(!escenaHistoria.audioNadia1Listo)return;
    const e=obtenerElementosEscenaHistoria();
    if(e.arbol){
        e.arbol.classList.remove("arbol-oculto");
        e.arbol.classList.add("arbol-visible");
    }
    if(e.escena)e.escena.classList.add("escena-en-movimiento");
    programarEsperaHistoria("arbol-aparece",2400,function(){
        mostrarDialogoHistoria("narrador","Narrador","De pronto, un sonido profundo, como el crujir de una puerta antigua, rompió el silencio. No venía del viento, sino de las entrañas mismas de la tierra.");
        reproducirAudioNarracionParrafo3();
        escenaHistoria.fase="narrador-parrafo3";
        escenaHistoria.activa=true;
        if(escenaHistoria.audioParrafo3Listo)continuarTrasParrafo3Historia();
    });
}
/* Activa la siguiente intervención cuando termina la tercera narración. */
function continuarTrasParrafo3Historia(){
    if(!escenaHistoria.audioParrafo3Listo)return;
    programarEsperaHistoria("presenta-voz",600,function(){
        mostrarDialogoHistoria("arbol","Abuelo Árbol","Nadia... acércate, pequeña exploradora... no temas a mis ramas cansadas.");
        reproducirAudioArbol1();
        escenaHistoria.fase="dialogo-arbol-inicial";
        escenaHistoria.activa=true;
        if(escenaHistoria.audioArbol1Listo)continuarTrasAudioArbolHistoria();
    });
}
/* Programa el siguiente evento después del primer audio del árbol. */
function continuarTrasAudioArbolHistoria(){
    if(!escenaHistoria.audioArbol1Listo)return;
    programarEsperaHistoria("llamado-arbol",900,acercarNadiaAlArbolHistoria);
}
/* Programa una pausa controlada entre acciones clave de la escena 1. */
function programarEsperaHistoria(fase,duracion,accion){
    escenaHistoria.activa=true;
    escenaHistoria.pausada=false;
    escenaHistoria.fase=fase;
    escenaHistoria.esperaInicio=performance.now();
    escenaHistoria.esperaRestante=duracion;
    escenaHistoria.accionEspera=accion;
    clearTimeout(escenaHistoria.timeoutPaso);
    escenaHistoria.timeoutPaso=setTimeout(ejecutarEsperaHistoria,duracion);
}
/* Ejecuta la acción pendiente al terminar una espera de la escena 1. */
function ejecutarEsperaHistoria(){
    escenaHistoria.timeoutPaso=null;
    const accion=escenaHistoria.accionEspera;
    escenaHistoria.accionEspera=null;
    if(typeof accion==="function")accion();
}
/* Acerca a Nadia al árbol cuando la narración lo requiere. */
function acercarNadiaAlArbolHistoria(){
    const e=obtenerElementosEscenaHistoria();
    if(!e.nadia||!e.arbol){
        finalizarEscenaHistoria();
        return;
    }
    const nr=e.nadia.getBoundingClientRect(),ar=e.arbol.getBoundingClientRect(),dest=Math.max(escenaHistoria.actualX,escenaHistoria.actualX+((ar.left-nr.left)-nr.width-30));
    escenaHistoria.movimientoAcercamientoTerminado=false;
    mostrarDialogoHistoria("narrador","Narrador","Sorprendida y con el corazón latiendo con fuerza, Nadia caminó lentamente hacia el centro del claro. Allí, el roble más antiguo del lugar la miró con una sabiduría de siglos.");
    reproducirAudioNarracionParrafo4();
    iniciarMovimientoHistoria("acercarse-arbol",escenaHistoria.actualX,dest,5200,completarAcercamientoAlArbolHistoria);
}
/* Confirma que Nadia ya llegó al árbol y detiene sus pasos. */
function completarAcercamientoAlArbolHistoria(){
    const e=obtenerElementosEscenaHistoria();
    escenaHistoria.movimientoAcercamientoTerminado=true;
    if(e.nadia)e.nadia.classList.remove("nadia-caminando");
    detenerPasosHistoria();
    if(escenaHistoria.audioParrafo4Listo)continuarTrasParrafo4Historia();
}
/* Retoma la historia cuando el acercamiento y la cuarta narración concluyen. */
function continuarTrasParrafo4Historia(){
    if(!escenaHistoria.movimientoAcercamientoTerminado||!escenaHistoria.audioParrafo4Listo)return;
    dialogoEsenciaBosqueHistoria();
}
/* Muestra el momento en que el árbol explica el problema del bosque. */
function dialogoEsenciaBosqueHistoria(){
    const e=obtenerElementosEscenaHistoria();
    if(e.nadia)e.nadia.classList.remove("nadia-caminando");
    detenerPasosHistoria();
    mostrarDialogoHistoria("arbol","Abuelo Árbol","El bosque ha perdido su esencia, Nadia. Las palabras que nos daban vida se han desvanecido y el olvido nos está marchitando. Necesitamos de tu ayuda para recuperar lo que fuimos.");
    reproducirAudioArbol2();
    escenaHistoria.fase="dialogo-arbol-esencia";
    escenaHistoria.activa=true;
    if(escenaHistoria.audioArbol2Listo)continuarTrasDialogoArbol2Historia();
}
/* Lleva la escena al diálogo de respuesta de Nadia. */
function continuarTrasDialogoArbol2Historia(){
    if(!escenaHistoria.audioArbol2Listo)return;
    mostrarDialogoHistoria("nadia","Nadia","Entonces te prometo que ayudaré a devolverle su vida. No dejaré que este lugar desaparezca.");
    reproducirAudioNadia2();
    escenaHistoria.fase="dialogo-nadia-final";
    escenaHistoria.activa=true;
    if(escenaHistoria.audioNadia2Listo)continuarTrasDialogoNadiaFinalHistoria();
}
/* Hace visible el mapa antes de iniciar su animación. */
function mostrarMapaHistoria(){
    const e=obtenerElementosEscenaHistoria();
    if(!e.visor||!e.arbol||!e.mapa){
        finalizarEscenaHistoria();
        return;
    }
    const vr=e.visor.getBoundingClientRect(),ar=e.arbol.getBoundingClientRect();
    escenaHistoria.mapaOrigenX=(ar.left-vr.left)+(ar.width*.18);
    escenaHistoria.mapaOrigenY=(ar.top-vr.top)+(ar.height*.44);
    e.mapa.classList.add("mapa-visible");
    e.mapa.classList.remove("mapa-volando");
    e.mapa.style.transform="translate("+escenaHistoria.mapaOrigenX+"px, "+escenaHistoria.mapaOrigenY+"px)";
    programarEsperaHistoria("mapa-aparece",1400,iniciarVueloMapaHistoria);
}
/* Calcula el trayecto del mapa desde el árbol hasta Nadia. */
function iniciarVueloMapaHistoria(){
    const e=obtenerElementosEscenaHistoria();
    if(!e.visor||!e.arbol||!e.nadia||!e.mapa){
        finalizarEscenaHistoria();
        return;
    }
    const vr=e.visor.getBoundingClientRect(),ar=e.arbol.getBoundingClientRect(),nr=e.nadia.getBoundingClientRect();
    escenaHistoria.mapaOrigenX=(ar.left-vr.left)+(ar.width*.18);
    escenaHistoria.mapaOrigenY=(ar.top-vr.top)+(ar.height*.44);
    escenaHistoria.mapaDestinoX=(nr.left-vr.left)+(nr.width*.52);
    escenaHistoria.mapaDestinoY=(nr.top-vr.top)+(nr.height*.32);
    e.mapa.classList.add("mapa-visible","mapa-volando");
    e.mapa.style.transform="translate("+escenaHistoria.mapaOrigenX+"px, "+escenaHistoria.mapaOrigenY+"px)";
    escenaHistoria.fase="vuelo-mapa";
    escenaHistoria.activa=true;
    escenaHistoria.mapaInicio=performance.now();
    escenaHistoria.mapaDuracionActual=escenaHistoria.mapaDuracionTotal;
    escenaHistoria.mapaProgreso=0;
    escenaHistoria.mapaProgresoBase=0;
    escenaHistoria.rafId=requestAnimationFrame(animarMapaHistoria);
}
/* Actualiza cuadro a cuadro el vuelo del mapa dentro del visor. */
function animarMapaHistoria(){
    const e=obtenerElementosEscenaHistoria();
    if(!e.mapa||!escenaHistoria.activa||escenaHistoria.pausada||escenaHistoria.fase!=="vuelo-mapa")return;
    const ahora=performance.now(),trans=ahora-escenaHistoria.mapaInicio,av=Math.min(trans/escenaHistoria.mapaDuracionActual,1);
    escenaHistoria.mapaProgreso=escenaHistoria.mapaProgresoBase+(av*(1-escenaHistoria.mapaProgresoBase));
    const x=escenaHistoria.mapaOrigenX+((escenaHistoria.mapaDestinoX-escenaHistoria.mapaOrigenX)*escenaHistoria.mapaProgreso),yb=escenaHistoria.mapaOrigenY+((escenaHistoria.mapaDestinoY-escenaHistoria.mapaOrigenY)*escenaHistoria.mapaProgreso),ond=Math.sin(escenaHistoria.mapaProgreso*Math.PI*4)*16;
    e.mapa.style.transform="translate("+x+"px, "+(yb+ond)+"px)";
    if(escenaHistoria.mapaProgreso<1){
        escenaHistoria.rafId=requestAnimationFrame(animarMapaHistoria);
        return;
    }
    escenaHistoria.llevaMapa=true;
    escenaHistoria.mapaAnclajeX=escenaHistoria.actualX;
    e.mapa.classList.remove("mapa-volando");
    e.mapa.style.transform="translate("+escenaHistoria.mapaDestinoX+"px, "+escenaHistoria.mapaDestinoY+"px)";
    mostrarDialogoHistoria("nadia","Nadia","Lo lograré, Abuelo Roble. Voy a recorrer cada rincón y recuperaré la esencia del bosque. ¡La magia de las palabras volverá a brillar aquí!");
    reproducirAudioNadia3();
    escenaHistoria.fase="dialogo-nadia-cierre";
    escenaHistoria.activa=true;
    if(escenaHistoria.audioNadia3Listo)continuarTrasDialogoNadiaCierreHistoria();
}
/* Programa la salida final de Nadia tras su promesa. */
function continuarTrasDialogoNadiaCierreHistoria(){
    if(!escenaHistoria.audioNadia3Listo)return;
    programarEsperaHistoria("decision-final",1800,salirDelBosqueHistoria);
}
/* Abre la fase en la que el árbol entrega el mapa. */
function continuarTrasDialogoNadiaFinalHistoria(){
    if(!escenaHistoria.audioNadia2Listo)return;
    programarEsperaHistoria("pedido-ayuda",900,function(){
        mostrarDialogoHistoria("arbol","Abuelo Árbol","Tu valentía es la chispa que esperábamos. Toma, te doy este mapa mágico. Él te guiará a los tres templos de la palabra donde residen los guardianes de nuestra historia.");
        reproducirAudioArbol3();
        escenaHistoria.fase="dialogo-arbol-mapa";
        escenaHistoria.activa=true;
        if(escenaHistoria.audioArbol3Listo)continuarTrasDialogoArbol3Historia();
    });
}
/* Activa la aparición del mapa después de la explicación del árbol. */
function continuarTrasDialogoArbol3Historia(){
    if(!escenaHistoria.audioArbol3Listo)return;
    programarEsperaHistoria("explica-mapa",900,mostrarMapaHistoria);
}
/* Envía a Nadia hacia la salida para cerrar la escena 1. */
function salirDelBosqueHistoria(){
    const e=obtenerElementosEscenaHistoria();
    if(!e.visor||!e.nadia){
        finalizarEscenaHistoria();
        return;
    }
    const vr=e.visor.getBoundingClientRect(),nr=e.nadia.getBoundingClientRect(),salida=escenaHistoria.actualX+Math.max(190,vr.right-nr.left+70);
    iniciarMovimientoHistoria("salir-bosque",escenaHistoria.actualX,salida,3400,function(){
        marcarCapituloHistoriaComoCompletado("escena1");
        finalizarEscenaHistoria();
    });
}
/* Pausa o reanuda la escena 1 sin perder el progreso alcanzado. */
function alternarPausaEscenaHistoria(){
    const e=obtenerElementosEscenaHistoria();
    if(!e.escena||!e.botonPausa||(!escenaHistoria.activa&&!escenaHistoria.pausada))return;
    /* Al pausar, se congela la fase actual y solo se frenan los audios que siguen activos. */
    if(escenaHistoria.activa){
        escenaHistoria.activa=false;
        escenaHistoria.pausada=true;
        pausarFaseHistoria();
        e.escena.classList.add("escena-pausada");
        pausarAudio(audioPasosHistoria);
        if(escenaHistoria.fase==="intro-caminar"&&!escenaHistoria.audioParrafo1Listo)pausarAudio(audioNarracionParrafo1);
        if(escenaHistoria.fase==="intro-caminar"&&escenaHistoria.audioParrafo1Listo&&!escenaHistoria.audioParrafo2Listo)pausarAudio(audioNarracionParrafo2);
        if(escenaHistoria.fase==="dialogo-nadia-inicial"&&!escenaHistoria.audioNadia1Listo)pausarAudio(audioNadiaDialogo1);
        if(escenaHistoria.fase==="narrador-parrafo3"&&!escenaHistoria.audioParrafo3Listo)pausarAudio(audioNarracionParrafo3);
        if(escenaHistoria.fase==="dialogo-arbol-inicial"&&!escenaHistoria.audioArbol1Listo)pausarAudio(audioArbolDialogo1);
        if(escenaHistoria.fase==="acercarse-arbol"&&!escenaHistoria.audioParrafo4Listo)pausarAudio(audioNarracionParrafo4);
        if(escenaHistoria.fase==="dialogo-arbol-esencia"&&!escenaHistoria.audioArbol2Listo)pausarAudio(audioArbolDialogo2);
        if(escenaHistoria.fase==="dialogo-nadia-final"&&!escenaHistoria.audioNadia2Listo)pausarAudio(audioNadiaDialogo2);
        if(escenaHistoria.fase==="dialogo-arbol-mapa"&&!escenaHistoria.audioArbol3Listo)pausarAudio(audioArbolDialogo3);
        if(escenaHistoria.fase==="dialogo-nadia-cierre"&&!escenaHistoria.audioNadia3Listo)pausarAudio(audioNadiaDialogo3);
        /* El mapa tambien recibe un estado visual de pausa para que el usuario note que todo quedo congelado. */
        if(e.mapa)e.mapa.classList.add("mapa-pausado");
        liberarInicioEscenas("escena1");
        e.botonPausa.textContent="▶ Reanudar";
        return;
    }
    /* Al reanudar, se restauran clases visuales y se retoma exactamente la fase pausada. */
    escenaHistoria.activa=true;
    escenaHistoria.pausada=false;
    e.escena.classList.remove("escena-pausada");
    if(e.mapa)e.mapa.classList.remove("mapa-pausado");
    bloquearInicioEscenas("escena1");
    e.botonPausa.textContent="⏸ Pausar";
    reanudarFaseHistoria();
}
/* Congela la fase actual de la escena 1 según el tipo de acción en curso. */
function pausarFaseHistoria(){
    if(escenaHistoria.fase==="intro-caminar"||escenaHistoria.fase==="acercarse-arbol"||escenaHistoria.fase==="salir-bosque"){
        escenaHistoria.duracionMovimientoActual=escenaHistoria.duracionMovimientoTotal*(1-escenaHistoria.progresoMovimiento);
        escenaHistoria.progresoMovimientoBase=escenaHistoria.progresoMovimiento;
        cancelAnimationFrame(escenaHistoria.rafId);
        return;
    }
    if(escenaHistoria.fase==="dialogo-nadia-inicial"||escenaHistoria.fase==="narrador-parrafo3"||escenaHistoria.fase==="dialogo-arbol-inicial"||escenaHistoria.fase==="dialogo-arbol-esencia"||escenaHistoria.fase==="dialogo-nadia-final"||escenaHistoria.fase==="dialogo-arbol-mapa"||escenaHistoria.fase==="dialogo-nadia-cierre"||escenaHistoria.fase==="arbol-aparece"||escenaHistoria.fase==="presenta-voz"||escenaHistoria.fase==="llamado-arbol"||escenaHistoria.fase==="pedido-ayuda"||escenaHistoria.fase==="explica-mapa"||escenaHistoria.fase==="mapa-aparece"||escenaHistoria.fase==="decision-final"){
        clearTimeout(escenaHistoria.timeoutPaso);
        escenaHistoria.timeoutPaso=null;
        escenaHistoria.esperaRestante=Math.max(0,escenaHistoria.esperaRestante-(performance.now()-escenaHistoria.esperaInicio));
        return;
    }
    if(escenaHistoria.fase==="vuelo-mapa"){
        escenaHistoria.mapaDuracionActual=escenaHistoria.mapaDuracionTotal*(1-escenaHistoria.mapaProgreso);
        escenaHistoria.mapaProgresoBase=escenaHistoria.mapaProgreso;
        cancelAnimationFrame(escenaHistoria.rafId);
    }
}
/* Retoma la fase pausada de la escena 1 desde el mismo punto. */
function reanudarFaseHistoria(){
    if(escenaHistoria.fase==="intro-caminar"||escenaHistoria.fase==="acercarse-arbol"||escenaHistoria.fase==="salir-bosque"){
        escenaHistoria.inicioMovimiento=performance.now();
        escenaHistoria.rafId=requestAnimationFrame(animarMovimientoHistoria);
        reproducirPasosHistoria();
        if(escenaHistoria.fase==="intro-caminar"&&!escenaHistoria.audioParrafo1Listo)reproducirAudio(audioNarracionParrafo1);
        if(escenaHistoria.fase==="intro-caminar"&&escenaHistoria.audioParrafo1Listo&&!escenaHistoria.audioParrafo2Listo)reproducirAudio(audioNarracionParrafo2);
        if(escenaHistoria.fase==="acercarse-arbol"&&!escenaHistoria.audioParrafo4Listo)reproducirAudio(audioNarracionParrafo4);
        return;
    }
    if(escenaHistoria.fase==="dialogo-nadia-inicial"){
        if(!escenaHistoria.audioNadia1Listo)reproducirAudio(audioNadiaDialogo1);
        return;
    }
    if(escenaHistoria.fase==="narrador-parrafo3"){
        if(!escenaHistoria.audioParrafo3Listo)reproducirAudio(audioNarracionParrafo3);
        return;
    }
    if(escenaHistoria.fase==="dialogo-arbol-inicial"){
        if(!escenaHistoria.audioArbol1Listo)reproducirAudio(audioArbolDialogo1);
        return;
    }
    if(escenaHistoria.fase==="dialogo-arbol-esencia"){
        if(!escenaHistoria.audioArbol2Listo)reproducirAudio(audioArbolDialogo2);
        return;
    }
    if(escenaHistoria.fase==="dialogo-nadia-final"){
        if(!escenaHistoria.audioNadia2Listo)reproducirAudio(audioNadiaDialogo2);
        return;
    }
    if(escenaHistoria.fase==="dialogo-arbol-mapa"){
        if(!escenaHistoria.audioArbol3Listo)reproducirAudio(audioArbolDialogo3);
        return;
    }
    if(escenaHistoria.fase==="dialogo-nadia-cierre"){
        if(!escenaHistoria.audioNadia3Listo)reproducirAudio(audioNadiaDialogo3);
        return;
    }
    if(escenaHistoria.fase==="arbol-aparece"||escenaHistoria.fase==="presenta-voz"||escenaHistoria.fase==="llamado-arbol"||escenaHistoria.fase==="pedido-ayuda"||escenaHistoria.fase==="explica-mapa"||escenaHistoria.fase==="mapa-aparece"||escenaHistoria.fase==="decision-final"){
        escenaHistoria.esperaInicio=performance.now();
        escenaHistoria.timeoutPaso=setTimeout(ejecutarEsperaHistoria,escenaHistoria.esperaRestante);
        return;
    }
    if(escenaHistoria.fase==="vuelo-mapa"){
        escenaHistoria.mapaInicio=performance.now();
        escenaHistoria.rafId=requestAnimationFrame(animarMapaHistoria);
    }
}
/* Cierra la escena 1 y devuelve sus controles al estado inicial. */
function finalizarEscenaHistoria(){
    const e=obtenerElementosEscenaHistoria();
    reiniciarEstadoEscenaHistoria();
    if(e.escena)e.escena.classList.remove("escena-en-movimiento","escena-pausada");
    if(e.botonInicio)e.botonInicio.disabled=false;
    if(e.botonPausa){
        e.botonPausa.disabled=true;
        e.botonPausa.textContent="⏸ Pausar";
    }
    detenerPasosHistoria();
    detenerAudio(audioNarracionParrafo1);
    detenerAudio(audioNarracionParrafo2);
    detenerAudio(audioNarracionParrafo3);
    detenerAudio(audioNarracionParrafo4);
    detenerAudio(audioNadiaDialogo1);
    detenerAudio(audioNadiaDialogo2);
    detenerAudio(audioNadiaDialogo3);
    detenerAudio(audioArbolDialogo1);
    detenerAudio(audioArbolDialogo2);
    detenerAudio(audioArbolDialogo3);
    liberarInicioEscenas("escena1");
}
/* Cancela la síntesis de voz si el usuario abandona la página. */
window.addEventListener("beforeunload",function(){
    if("speechSynthesis"in window)window.speechSynthesis.cancel();
});
/* ===================================================== */
/* INICIALIZACION GENERAL DEL SITIO                     */
/* ===================================================== */
/* Prepara historia, accesibilidad y capítulo 2 en cuanto existe el DOM de la página actual. */
document.addEventListener("DOMContentLoaded",function(){
    aplicarPreferenciasAccesibilidadGuardadas();
    prepararMapaHistoria();
    prepararAudiosHistoria();
    prepararAudiosCapituloDos();
    reiniciarVisualesHistoria();
    prepararNadiaCapituloDos();
    actualizarBotonesInicioEscenas();
    actualizarIndicadoresProgresoHistoria();
    renderizarPanelApi();
});
/* ===================================================== */
/* CAPITULO 2: LA GRAN CASCADA                          */
/* ===================================================== */
/* Secuencia narrativa base del capítulo 2 con tiempos, diálogos y movimientos por paso. */
const secuenciaCapituloDos=[
{
    tipo:"narrador",personaje:"Narrador",texto:"Siguiendo las brillantes líneas del mapa que el Abuelo Roble le había entregado, Nadia caminó entre helechos gigantes que parecían haber perdido su frescura. Tras un largo sendero, llegó a la base de una montaña donde debería estar la Gran Cascada. Pero algo estaba mal: el agua no se movía. Estaba congelada en el aire, gris y silenciosa, como si el tiempo se hubiera detenido de golpe.",duracion:11200,mapaVisible:true,mostrarCascada:false,movimiento:{
        desde:0,hasta:"cascada",duracion:9200
    }
},
{
    tipo:"narrador",personaje:"Narrador",texto:"De pronto, una voz líquida y profunda, que parecía venir de las entrañas de las rocas húmedas, rompió el silencio del bosque marchito.",duracion:5600,mapaVisible:false,mostrarCascada:false
},
{
    tipo:"cascada",personaje:"Cascada",texto:"Detente, pequeña viajera de ojos curiosos. Soy el Espíritu de la Cascada. Para devolverme el movimiento y el color, debes demostrar que tu corazón entiende el arte de contar lo que sucede en el tiempo. Escucha con atención mi enigma...",duracion:9300,mapaVisible:false,mostrarCascada:true
},
{
    tipo:"cascada",personaje:"Cascada",texto:"Viajo por los senderos del tiempo con un inicio que te atrapa, un nudo lleno de aventuras y un final que te libera. Cuento los hechos que le ocurren a los valientes y a los curiosos, entrelazando sus vidas en una sola memoria para que nunca se olviden. ¿Qué tipo de texto soy?",duracion:10800,mapaVisible:false,mostrarCascada:true
},
{
    tipo:"nadia",personaje:"Nadia",texto:"Mmm... hablas de sucesos que pasan en orden, de personajes que viven aventuras y de historias que tienen un principio y un fin... ¡Ya lo sé! Eres el Texto Narrativo, porque tu esencia es contarnos lo que sucede para que las leyendas vivan por siempre.",duracion:9800,mapaVisible:false,mostrarCascada:true
},
{
    tipo:"narrador",personaje:"Narrador",texto:"En ese instante, un destello azul recorrió las rocas. El agua, antes estática y gris, recuperó su brillo y empezó a caer con un rugido alegre, salpicando todo de vida. Nadia sonrió al ver que el mapa brillaba con más fuerza; la primera esencia del bosque había regresado.",duracion:8600,mapaVisible:true,mostrarCascada:true,restaurarCascada:true,fondoFinal:true,salida:{
        duracion:3600,retraso:2300
    }
}];
const POSICION_INICIAL_NADIA_DOS_NUEVA=0;
const VELOCIDAD_MOVIMIENTO_CAPITULO_DOS=0.045;
const secuenciaCapituloDosNueva=secuenciaCapituloDos;
/* Guarda el estado vivo del capítulo 2 mientras la escena está activa o pausada. */
const estadoCapituloDos={
    activo:false,pausado:false,indice:0,timeout:null,salidaTimeout:null,inicioEspera:0,esperaRestante:0,rafId:null,movimientoActivo:false,movimientoInicio:0,movimientoDuracion:0,movimientoRestante:0,movimientoDesde:0,movimientoHasta:0,movimientoProgreso:0,movimientoBase:0,movimientoCallback:null,xActual:POSICION_INICIAL_NADIA_DOS_NUEVA,salidaIniciada:false,temporizadores:[],audioActual:null,esperaAudioCleanup:null
};
/* Prepara la versión visual y la posición base de Nadia para el capítulo 2. */
function prepararNadiaCapituloDosVisual(){
    prepararNadiaCapituloDos();
    const e=obtenerElementosCapituloDos();
    if(e.nadia)e.nadia.style.setProperty("--nadia-dos-x",POSICION_INICIAL_NADIA_DOS_NUEVA+"px");
}
/* Crea y precarga los audios que intervienen en el capítulo 2. */
function prepararAudiosCapituloDos(){
    if(!audioNarradorCapituloDosUno){
        audioNarradorCapituloDosUno=new Audio("audio/narrador1.mp3");
        audioNarradorCapituloDosUno.preload="auto";
    }
    if(!audioNarradorCapituloDosDos){
        audioNarradorCapituloDosDos=new Audio("audio/narrador2.mp3");
        audioNarradorCapituloDosDos.preload="auto";
    }
    if(!audioCascadaCapituloDosUno){
        audioCascadaCapituloDosUno=new Audio("audio/cascada1.mp3");
        audioCascadaCapituloDosUno.preload="auto";
    }
    if(!audioCascadaCapituloDosDos){
        audioCascadaCapituloDosDos=new Audio("audio/cascada2.mp3");
        audioCascadaCapituloDosDos.preload="auto";
    }
    if(!audioNadiaCapituloDosUno){
        audioNadiaCapituloDosUno=new Audio("audio/nadia4.mp3");
        audioNadiaCapituloDosUno.preload="auto";
    }
    if(!audioNarradorCapituloDosTres){
        audioNarradorCapituloDosTres=new Audio("audio/narrador3.mp3");
        audioNarradorCapituloDosTres.preload="auto";
    }
    if(!audioAmbienteCascadaCapituloDos){
        audioAmbienteCascadaCapituloDos=new Audio("audio/cascada.mp3");
        audioAmbienteCascadaCapituloDos.preload="auto";
        audioAmbienteCascadaCapituloDos.loop=true;
        audioAmbienteCascadaCapituloDos.volume=.22;
    }
    if(!audioPasosCapituloDos){
        audioPasosCapituloDos=new Audio("audio/pasosagua.mp3");
        audioPasosCapituloDos.preload="auto";
        audioPasosCapituloDos.loop=true;
        audioPasosCapituloDos.volume=.34;
    }
    [audioNarradorCapituloDosUno,audioNarradorCapituloDosDos,audioCascadaCapituloDosUno,audioCascadaCapituloDosDos,audioNadiaCapituloDosUno,audioNarradorCapituloDosTres,audioAmbienteCascadaCapituloDos,audioPasosCapituloDos].forEach(function(audio){
        if(audio&&audio.readyState<1)audio.load();
    });
}
/* Devuelve el audio del narrador que corresponde al paso actual del capítulo 2. */
function obtenerAudioNarradorCapituloDos(indice){
    if(indice===0)return audioNarradorCapituloDosUno;
    if(indice===1)return audioNarradorCapituloDosDos;
    if(indice===5)return audioNarradorCapituloDosTres;
    return null;
}
/* Devuelve el audio de la cascada que corresponde al paso actual del capítulo 2. */
function obtenerAudioCascadaCapituloDos(indice){
    if(indice===2)return audioCascadaCapituloDosUno;
    if(indice===3)return audioCascadaCapituloDosDos;
    return null;
}
/* Devuelve el audio de Nadia que corresponde al paso actual del capítulo 2. */
function obtenerAudioNadiaCapituloDos(indice){
    if(indice===4)return audioNadiaCapituloDosUno;
    return null;
}
/* Calcula la duración del audio del narrador o usa la duración de respaldo. */
function obtenerDuracionNarradorCapituloDos(indice,duracionFallback){
    const audio=obtenerAudioNarradorCapituloDos(indice);
    return audio&&Number.isFinite(audio.duration)&&audio.duration>0?Math.round(audio.duration*1000):duracionFallback;
}
/* Calcula la duración del audio de la cascada o usa la duración de respaldo. */
function obtenerDuracionCascadaCapituloDos(indice,duracionFallback){
    const audio=obtenerAudioCascadaCapituloDos(indice);
    return audio&&Number.isFinite(audio.duration)&&audio.duration>0?Math.round(audio.duration*1000):duracionFallback;
}
/* Calcula la duración del audio de Nadia o usa la duración de respaldo. */
function obtenerDuracionNadiaCapituloDos(indice,duracionFallback){
    const audio=obtenerAudioNadiaCapituloDos(indice);
    return audio&&Number.isFinite(audio.duration)&&audio.duration>0?Math.round(audio.duration*1000):duracionFallback;
}
/* Reproduce el audio narrado del paso actual del capítulo 2. */
function reproducirAudioNarradorCapituloDos(indice){
    prepararAudiosCapituloDos();
    const audio=obtenerAudioNarradorCapituloDos(indice);
    if(!audio)return null;
    if(estadoCapituloDos.audioActual&&estadoCapituloDos.audioActual!==audio)detenerAudio(estadoCapituloDos.audioActual);
    estadoCapituloDos.audioActual=audio;
    detenerAudio(audio);
    reproducirAudio(audio);
    return audio;
}
/* Reproduce el audio de la cascada del paso actual del capítulo 2. */
function reproducirAudioCascadaCapituloDos(indice){
    prepararAudiosCapituloDos();
    const audio=obtenerAudioCascadaCapituloDos(indice);
    if(!audio)return null;
    if(estadoCapituloDos.audioActual&&estadoCapituloDos.audioActual!==audio)detenerAudio(estadoCapituloDos.audioActual);
    estadoCapituloDos.audioActual=audio;
    detenerAudio(audio);
    reproducirAudio(audio);
    return audio;
}
/* Reproduce el audio de Nadia del paso actual del capítulo 2. */
function reproducirAudioNadiaCapituloDos(indice){
    prepararAudiosCapituloDos();
    const audio=obtenerAudioNadiaCapituloDos(indice);
    if(!audio)return null;
    if(estadoCapituloDos.audioActual&&estadoCapituloDos.audioActual!==audio)detenerAudio(estadoCapituloDos.audioActual);
    estadoCapituloDos.audioActual=audio;
    detenerAudio(audio);
    reproducirAudio(audio);
    return audio;
}
/* Activa el ambiente de agua restaurada durante el cierre del capítulo 2. */
function reproducirAmbienteCascadaCapituloDos(){
    prepararAudiosCapituloDos();
    if(!audioAmbienteCascadaCapituloDos)return;
    detenerAudio(audioAmbienteCascadaCapituloDos);
    reproducirAudio(audioAmbienteCascadaCapituloDos);
}
/* Activa el efecto de pasos del capítulo 2. */
function reproducirPasosCapituloDos(){
    prepararAudiosCapituloDos();
    if(audioPasosCapituloDos)reproducirAudio(audioPasosCapituloDos);
}
/* Detiene el efecto de pasos del capítulo 2. */
function detenerPasosCapituloDos(){
    detenerAudio(audioPasosCapituloDos);
}
/* Detiene todos los audios asociados al capítulo 2. */
function detenerAudiosCapituloDos(){
    [audioNarradorCapituloDosUno,audioNarradorCapituloDosDos,audioCascadaCapituloDosUno,audioCascadaCapituloDosDos,audioNadiaCapituloDosUno,audioNarradorCapituloDosTres,audioAmbienteCascadaCapituloDos,audioPasosCapituloDos].forEach(function(audio){
        detenerAudio(audio);
    });
    estadoCapituloDos.audioActual=null;
}
/* Limpia los temporizadores activos del capítulo 2. */
function limpiarTemporizadoresCapituloDos(){
    limpiarEsperaAudio(estadoCapituloDos);
    estadoCapituloDos.temporizadores.forEach(function(temporizador){
        clearTimeout(temporizador.id);
    });
    estadoCapituloDos.temporizadores=[];
}
/* Registra una acción diferida para mantener sincronía dentro del capítulo 2. */
function registrarTemporizadorCapituloDos(nombre,espera,accion){
    const temporizador={
        nombre:nombre,restante:espera,inicio:performance.now(),accion:accion,id:null
    };
    temporizador.id=setTimeout(function(){
        estadoCapituloDos.temporizadores=estadoCapituloDos.temporizadores.filter(function(item){
            return item!==temporizador;
        });
        accion();
    },espera);
    estadoCapituloDos.temporizadores.push(temporizador);
}
/* Pausa todos los temporizadores del capítulo 2 conservando el tiempo restante. */
function pausarTemporizadoresCapituloDos(){
    estadoCapituloDos.temporizadores.forEach(function(temporizador){
        clearTimeout(temporizador.id);
        temporizador.id=null;
        temporizador.restante=Math.max(0,temporizador.restante-(performance.now()-temporizador.inicio));
    });
}
/* Reanuda los temporizadores pausados del capítulo 2. */
function reanudarTemporizadoresCapituloDos(){
    estadoCapituloDos.temporizadores.forEach(function(temporizador){
        temporizador.inicio=performance.now();
        temporizador.id=setTimeout(function(){
            estadoCapituloDos.temporizadores=estadoCapituloDos.temporizadores.filter(function(item){
                return item!==temporizador;
            });
            temporizador.accion();
        },temporizador.restante);
    });
}
/* Espera el tiempo del audio activo antes de avanzar al siguiente paso del capítulo 2. */
function esperarFinAudioCapituloDos(audio,retraso,accion,duracionFallback){
    esperarFinAudioReal(estadoCapituloDos,registrarTemporizadorCapituloDos,"espera-audio-cap2",audio,retraso,accion,duracionFallback);
}
/* Reúne los elementos del DOM que utiliza el capítulo 2. */
function obtenerElementosCapituloDos(){
    const escena=document.getElementById("escena2");
    return{
        escena:escena,
        visor:document.getElementById("visor2"),
        nadia:document.getElementById("nadia-escena-dos"),
        mapa:document.getElementById("mapa-capitulo-dos"),
        cascada:document.getElementById("cascada-escena"),
        dialogo:document.getElementById("dialogo-historia-dos"),
        dialogoPersonaje:document.getElementById("dialogo-personaje-dos"),
        dialogoTexto:document.getElementById("dialogo-texto-dos"),
        botonInicio:document.getElementById("botonIniciarEscenaDos"),
        botonPausa:document.getElementById("botonPausaEscenaDos")
    };
}
/* Oculta el cuadro de diálogo del capítulo 2. */
function ocultarDialogoCapituloDos(){
    const e=obtenerElementosCapituloDos();
    if(!e.dialogo)return;
    e.dialogo.classList.remove("dialogo-visible","dialogo-narrador","dialogo-nadia","dialogo-arbol","dialogo-cap2-inferior","dialogo-cap2-superior");
    e.dialogo.classList.add("dialogo-oculto");
    e.dialogo.style.left="";
    e.dialogo.style.top="";
    e.dialogo.style.right="";
    e.dialogo.style.bottom="";
    e.dialogo.style.width="";
}
/* Ajusta la posición del diálogo dentro del visor del capítulo 2. */
function posicionarDialogoCapituloDos(tipo){
    const e=obtenerElementosCapituloDos();
    if(!e.dialogo||!e.visor)return;
    if(tipo==="narrador"){
        e.dialogo.classList.remove("dialogo-cap2-inferior");
        e.dialogo.classList.add("dialogo-cap2-superior");
        e.dialogo.style.left="16px";
        e.dialogo.style.right="16px";
        e.dialogo.style.top="16px";
        e.dialogo.style.bottom="auto";
        e.dialogo.style.width="auto";
        e.dialogo.style.setProperty("--punta-x","34px");
        return;
    }
    const objetivo=tipo==="nadia"?e.nadia:e.cascada;
    const visorRect=e.visor.getBoundingClientRect();
    e.dialogo.classList.remove("dialogo-cap2-superior");
    e.dialogo.classList.add("dialogo-cap2-inferior");
    e.dialogo.style.left="18px";
    e.dialogo.style.right="18px";
    e.dialogo.style.top="auto";
    e.dialogo.style.bottom="16px";
    e.dialogo.style.width="auto";
    if(!objetivo){
        e.dialogo.style.setProperty("--punta-x","34px");
        return;
    }
    const rect=objetivo.getBoundingClientRect();
    const centro=(rect.left-visorRect.left)+(rect.width*.5);
    const ancho=visorRect.width-36;
    const punta=Math.min(ancho-28,Math.max(24,centro-18));
    e.dialogo.style.setProperty("--punta-x",punta+"px");
}
/* Muestra el diálogo activo del capítulo 2. */
function mostrarDialogoCapituloDos(tipo,personaje,texto){
    const e=obtenerElementosCapituloDos();
    if(!e.dialogo||!e.dialogoPersonaje||!e.dialogoTexto)return;
    const claseTipo=tipo==="cascada"?"arbol":tipo;
    e.dialogo.classList.remove("dialogo-oculto","dialogo-narrador","dialogo-nadia","dialogo-arbol","dialogo-cap2-inferior","dialogo-cap2-superior");
    e.dialogo.classList.add("dialogo-visible","dialogo-"+claseTipo);
    e.dialogoPersonaje.textContent=personaje;
    e.dialogoTexto.textContent=texto;
    posicionarDialogoCapituloDos(tipo);
}
/* Restablece el estado visual y lógico del capítulo 2. */
function reiniciarCapituloDos(){
    const e=obtenerElementosCapituloDos();
    limpiarTemporizadoresCapituloDos();
    detenerAudiosCapituloDos();
    clearTimeout(estadoCapituloDos.timeout);
    clearTimeout(estadoCapituloDos.salidaTimeout);
    cancelAnimationFrame(estadoCapituloDos.rafId);
    estadoCapituloDos.activo=false;
    estadoCapituloDos.pausado=false;
    estadoCapituloDos.indice=0;
    estadoCapituloDos.timeout=null;
    estadoCapituloDos.salidaTimeout=null;
    estadoCapituloDos.inicioEspera=0;
    estadoCapituloDos.esperaRestante=0;
    estadoCapituloDos.rafId=null;
    estadoCapituloDos.movimientoActivo=false;
    estadoCapituloDos.movimientoInicio=0;
    estadoCapituloDos.movimientoDuracion=0;
    estadoCapituloDos.movimientoRestante=0;
    estadoCapituloDos.movimientoDesde=0;
    estadoCapituloDos.movimientoHasta=0;
    estadoCapituloDos.movimientoProgreso=0;
    estadoCapituloDos.movimientoBase=0;
    estadoCapituloDos.movimientoCallback=null;
    estadoCapituloDos.xActual=POSICION_INICIAL_NADIA_DOS_NUEVA;
    estadoCapituloDos.salidaIniciada=false;
    estadoCapituloDos.temporizadores=[];
    estadoCapituloDos.audioActual=null;
    estadoCapituloDos.esperaAudioCleanup=null;
    ocultarDialogoCapituloDos();
    if(e.visor)e.visor.classList.remove("capitulo-dos-restaurado");
    if(e.nadia){
        e.nadia.classList.remove("nadia-caminando-dos","mapa-guardado");
        e.nadia.style.setProperty("--nadia-dos-x",POSICION_INICIAL_NADIA_DOS_NUEVA+"px");
    }
    if(e.cascada){
        e.cascada.classList.remove("cascada-visible","cascada-hablando","cascada-restaurada","cascada-desvaneciendo");
        e.cascada.classList.add("cascada-oculta");
    }
}
/* Ejecuta el paso actual del capítulo 2 y decide cuándo avanzar. */
function mostrarPasoCapituloDos(){
    const e=obtenerElementosCapituloDos();
    /* Si la secuencia ya termino o la escena dejo de estar activa, se cierra el capitulo. */
    if(!estadoCapituloDos.activo||estadoCapituloDos.indice>=secuenciaCapituloDosNueva.length){
        finalizarCapituloDos();
        return;
    }
    /* Cada paso limpia sus temporizadores anteriores para no mezclar acciones del paso previo. */
    limpiarTemporizadoresCapituloDos();
    const paso=secuenciaCapituloDosNueva[estadoCapituloDos.indice],
    esCierre=estadoCapituloDos.indice===secuenciaCapituloDosNueva.length-1,
    usaAudioNarrador=paso.tipo==="narrador"&&(estadoCapituloDos.indice===0||estadoCapituloDos.indice===1||estadoCapituloDos.indice===5),
    usaAudioCascada=paso.tipo==="cascada"&&(estadoCapituloDos.indice===2||estadoCapituloDos.indice===3),
    usaAudioNadia=paso.tipo==="nadia"&&estadoCapituloDos.indice===4,
    duracionNarrador=usaAudioNarrador?obtenerDuracionNarradorCapituloDos(estadoCapituloDos.indice,paso.duracion):paso.duracion,
    duracionCascada=usaAudioCascada?obtenerDuracionCascadaCapituloDos(estadoCapituloDos.indice,paso.duracion):paso.duracion,
    duracionNadia=usaAudioNadia?obtenerDuracionNadiaCapituloDos(estadoCapituloDos.indice,paso.duracion):paso.duracion,
    duracionPaso=usaAudioNarrador?duracionNarrador:usaAudioCascada?duracionCascada:usaAudioNadia?duracionNadia:paso.duracion,
    pausaEntrePasos=estadoCapituloDos.indice===0?450:estadoCapituloDos.indice===1?700:estadoCapituloDos.indice===2?350:estadoCapituloDos.indice===3?350:estadoCapituloDos.indice===4?450:0,
    duracionMovimiento=paso.movimiento?duracionPaso+pausaEntrePasos:duracionPaso,
    retrasoSaltos=esCierre&&paso.salto?950:paso.salto?paso.salto.retraso:0,
    duracionSaltos=esCierre&&paso.salto?1700:paso.salto?paso.salto.duracion:0,
    retrasoSalida=esCierre?Math.max(retrasoSaltos+duracionSaltos+80,Math.round(duracionPaso*.5)):paso.salida?paso.salida.retraso:0;
    /* El dialogo y las clases visuales se ajustan segun quien habla y el estado del escenario. */
    mostrarDialogoCapituloDos(paso.tipo,paso.personaje,paso.texto);
    if(e.nadia){
        e.nadia.classList.toggle("nadia-hablando-dos",paso.tipo==="nadia");
        if(!esCierre)e.nadia.classList.remove("nadia-celebrando-dos");
    }
    if(e.cascada){
        const visible=paso.mostrarCascada!==false;
        e.cascada.classList.toggle("cascada-visible",visible);
        e.cascada.classList.toggle("cascada-oculta",!visible);
        e.cascada.classList.toggle("cascada-hablando",paso.tipo==="cascada"||!!paso.hablaCascada);
        e.cascada.classList.toggle("cascada-restaurada",!!paso.restaurarCascada);
        e.cascada.classList.toggle("cascada-desvaneciendo",false);
    }
    if(e.visor)e.visor.classList.toggle("capitulo-dos-restaurado",!!paso.fondoFinal);
    /* Se elige el audio correcto segun el personaje que conduce el momento actual. */
    let audioPaso=null;
    if(usaAudioNarrador){
        audioPaso=obtenerAudioNarradorCapituloDos(estadoCapituloDos.indice);
        reproducirAudioNarradorCapituloDos(estadoCapituloDos.indice);
        if(estadoCapituloDos.indice===5)reproducirAmbienteCascadaCapituloDos();
    }
    else if(usaAudioCascada){
        audioPaso=obtenerAudioCascadaCapituloDos(estadoCapituloDos.indice);
        reproducirAudioCascadaCapituloDos(estadoCapituloDos.indice);
    }
    else if(usaAudioNadia){
        audioPaso=obtenerAudioNadiaCapituloDos(estadoCapituloDos.indice);
        reproducirAudioNadiaCapituloDos(estadoCapituloDos.indice);
    }
    else estadoCapituloDos.audioActual=null;
    /* El movimiento se sincroniza con la duracion del paso para que Nadia no termine antes del dialogo. */
    if(paso.movimiento)iniciarMovimientoCapituloDos(paso.movimiento.desde,paso.movimiento.hasta,duracionMovimiento);
    else if(!paso.salida)detenerMovimientoCapituloDos();
    /* El avance al siguiente paso depende del audio cuando existe; si no, se usa un temporizador. */
    if(estadoCapituloDos.indice<secuenciaCapituloDosNueva.length-1){
        const avanzar=function(){
            estadoCapituloDos.indice+=1;
            mostrarPasoCapituloDos();
        };
        if(audioPaso)esperarFinAudioCapituloDos(audioPaso,pausaEntrePasos,avanzar,duracionPaso);
        else{
            const esperaSiguiente=(paso.movimiento?Math.min(paso.duracion,estadoCapituloDos.movimientoDuracion||paso.duracion):paso.duracion)+pausaEntrePasos;
            registrarTemporizadorCapituloDos("siguiente-paso",esperaSiguiente,avanzar);
        }
    }
    /* En el cierre se programan los saltos, la salida y el desvanecimiento final de la cascada. */
    if(paso.salto)registrarTemporizadorCapituloDos("saltos-finales",retrasoSaltos,function(){
        iniciarSaltosCapituloDos(duracionSaltos);
    });
    if(esCierre&&e.cascada)registrarTemporizadorCapituloDos("desvanece-cascada",650,function(){
        e.cascada.classList.add("cascada-desvaneciendo");
    });
    if(paso.salida)registrarTemporizadorCapituloDos("salida-final",retrasoSalida,function(){
        iniciarSalidaCapituloDos("uniforme");
    });
    if(esCierre&&paso.salida){
        const duracionSalida=obtenerDuracionUniformeCapituloDos(estadoCapituloDos.xActual,estadoCapituloDos.xActual+520,3200);
        registrarTemporizadorCapituloDos("fin-escena",Math.max(retrasoSalida+duracionSalida,duracionPaso)+500,function(){
            marcarCapituloHistoriaComoCompletado("escena2");
            finalizarCapituloDos();
        });
    }
}
/* Calcula el punto hasta donde Nadia debe acercarse a la cascada. */
function obtenerDestinoCascadaCapituloDos(){
    const e=obtenerElementosCapituloDos();
    if(!e.visor||!e.nadia||!e.cascada)return 230;
    const visorRect=e.visor.getBoundingClientRect(),nadiaRect=e.nadia.getBoundingClientRect(),cascadaRect=e.cascada.getBoundingClientRect(),destino=(cascadaRect.left-visorRect.left)-(nadiaRect.width*.84);
    return Math.max(120,Math.round(destino));
}
/* Calcula una duración de movimiento uniforme para el capítulo 2. */
function obtenerDuracionUniformeCapituloDos(desde,hasta,minimo){
    return Math.max(minimo||2600,Math.round(Math.abs(hasta-desde)/VELOCIDAD_MOVIMIENTO_CAPITULO_DOS));
}
/* Inicia el capítulo 2 y bloquea el resto de escenas mientras se ejecuta. */
function iniciarEscenaCapituloDos(){
    const e=obtenerElementosCapituloDos();
    cerrarEscenasPausadas("escena2");
    if(!e.escena||estadoCapituloDos.activo||estadoCapituloDos.pausado||!puedeIniciarEscena("escena2"))return;
    prepararNadiaCapituloDosVisual();
    reiniciarCapituloDos();
    prepararNadiaCapituloDosVisual();
    bloquearInicioEscenas("escena2");
    estadoCapituloDos.activo=true;
    if(e.botonInicio)e.botonInicio.disabled=true;
    if(e.botonPausa){
        e.botonPausa.disabled=false;
        e.botonPausa.textContent="⏸ Pausar";
    }
    mostrarPasoCapituloDos();
}
/* Pausa o reanuda el capítulo 2 conservando su progreso. */
function alternarPausaEscenaCapituloDos(){
    const e=obtenerElementosCapituloDos();
    if(!e.botonPausa||(!estadoCapituloDos.activo&&!estadoCapituloDos.pausado))return;
    /* Al pausar se congelan temporizadores, movimiento y audio para no desincronizar la escena. */
    if(estadoCapituloDos.activo){
        estadoCapituloDos.activo=false;
        estadoCapituloDos.pausado=true;
        if(e.escena)e.escena.classList.add("escena-pausada");
        pausarTemporizadoresCapituloDos();
        pausarMovimientoCapituloDos();
        pausarAudio(estadoCapituloDos.audioActual);
        pausarAudio(audioAmbienteCascadaCapituloDos);
        pausarAudio(audioPasosCapituloDos);
        liberarInicioEscenas("escena2");
        e.botonPausa.textContent="▶ Reanudar";
        return;
    }
    /* Al reanudar, cada sistema vuelve solo si estaba participando en ese momento. */
    estadoCapituloDos.activo=true;
    estadoCapituloDos.pausado=false;
    if(e.escena)e.escena.classList.remove("escena-pausada");
    reanudarTemporizadoresCapituloDos();
    reanudarMovimientoCapituloDos();
    bloquearInicioEscenas("escena2");
    if(estadoCapituloDos.audioActual)reproducirAudio(estadoCapituloDos.audioActual);
    if(estadoCapituloDos.indice===5&&audioAmbienteCascadaCapituloDos)reproducirAudio(audioAmbienteCascadaCapituloDos);
    if(estadoCapituloDos.movimientoActivo)reproducirPasosCapituloDos();
    e.botonPausa.textContent="⏸ Pausar";
}
/* Cierra el capítulo 2, limpia sus efectos y libera el bloqueo global. */
function finalizarCapituloDos(){
    const e=obtenerElementosCapituloDos();
    limpiarTemporizadoresCapituloDos();
    cancelAnimationFrame(estadoCapituloDos.rafId);
    detenerAudiosCapituloDos();
    estadoCapituloDos.rafId=null;
    estadoCapituloDos.activo=false;
    estadoCapituloDos.pausado=false;
    estadoCapituloDos.movimientoActivo=false;
    if(e.escena)e.escena.classList.remove("escena-pausada");
    if(e.visor)e.visor.classList.remove("capitulo-dos-restaurado");
    if(e.nadia)e.nadia.classList.remove("nadia-caminando-dos","nadia-saltando-dos","nadia-hablando-dos","nadia-celebrando-dos");
    if(e.cascada){
        e.cascada.classList.remove("cascada-hablando","cascada-desvaneciendo","cascada-visible","cascada-restaurada");
        e.cascada.classList.add("cascada-oculta");
    }
    if(e.botonInicio)e.botonInicio.disabled=false;
    if(e.botonPausa){
        e.botonPausa.disabled=true;
        e.botonPausa.textContent="⏸ Pausar";
    }
    liberarInicioEscenas("escena2");
}
/* Actualiza la posición de Nadia dentro del capítulo 2. */
function actualizarPosicionNadiaCapituloDos(x){
    const e=obtenerElementosCapituloDos();
    estadoCapituloDos.xActual=x;
    if(e.nadia)e.nadia.style.setProperty("--nadia-dos-x",x+"px");
    if(e.dialogo&&e.dialogo.classList.contains("dialogo-visible")&&e.dialogo.classList.contains("dialogo-nadia"))posicionarDialogoCapituloDos("nadia");
}
/* Configura un desplazamiento de Nadia dentro del capítulo 2. */
function iniciarMovimientoCapituloDos(desde,hasta,duracion,callback){
    const e=obtenerElementosCapituloDos(),destino=hasta==="cascada"?obtenerDestinoCascadaCapituloDos():hasta,usarVelocidadUniforme=duracion==="uniforme",duracionFinal=usarVelocidadUniforme?obtenerDuracionUniformeCapituloDos(desde,destino,2800):duracion;
    cancelAnimationFrame(estadoCapituloDos.rafId);
    estadoCapituloDos.movimientoActivo=true;
    estadoCapituloDos.movimientoInicio=performance.now();
    estadoCapituloDos.movimientoDuracion=duracionFinal;
    estadoCapituloDos.movimientoRestante=duracionFinal;
    estadoCapituloDos.movimientoDesde=desde;
    estadoCapituloDos.movimientoHasta=destino;
    estadoCapituloDos.movimientoProgreso=0;
    estadoCapituloDos.movimientoBase=0;
    estadoCapituloDos.movimientoCallback=callback||null;
    if(e.nadia)e.nadia.classList.add("nadia-caminando-dos");
    reproducirPasosCapituloDos();
    actualizarPosicionNadiaCapituloDos(desde);
    estadoCapituloDos.rafId=requestAnimationFrame(animarMovimientoCapituloDos);
}
/* Anima cuadro a cuadro el movimiento del capítulo 2. */
function animarMovimientoCapituloDos(){
    const e=obtenerElementosCapituloDos();
    if(!estadoCapituloDos.movimientoActivo||!estadoCapituloDos.activo||estadoCapituloDos.pausado)return;
    const avance=Math.min((performance.now()-estadoCapituloDos.movimientoInicio)/estadoCapituloDos.movimientoDuracion,1);
    estadoCapituloDos.movimientoProgreso=estadoCapituloDos.movimientoBase+(avance*(1-estadoCapituloDos.movimientoBase));
    const x=estadoCapituloDos.movimientoDesde+((estadoCapituloDos.movimientoHasta-estadoCapituloDos.movimientoDesde)*estadoCapituloDos.movimientoProgreso);
    actualizarPosicionNadiaCapituloDos(x);
    if(estadoCapituloDos.movimientoProgreso<1){
        estadoCapituloDos.rafId=requestAnimationFrame(animarMovimientoCapituloDos);
        return;
    }
    estadoCapituloDos.rafId=null;
    estadoCapituloDos.movimientoActivo=false;
    detenerPasosCapituloDos();
    if(e.nadia)e.nadia.classList.remove("nadia-caminando-dos");
    const callback=estadoCapituloDos.movimientoCallback;
    estadoCapituloDos.movimientoCallback=null;
    if(typeof callback==="function")callback();
}
/* Detiene el movimiento en curso del capítulo 2. */
function detenerMovimientoCapituloDos(){
    const e=obtenerElementosCapituloDos();
    cancelAnimationFrame(estadoCapituloDos.rafId);
    estadoCapituloDos.rafId=null;
    estadoCapituloDos.movimientoActivo=false;
    estadoCapituloDos.movimientoCallback=null;
    detenerPasosCapituloDos();
    if(e.nadia)e.nadia.classList.remove("nadia-caminando-dos");
}
/* Congela el movimiento del capítulo 2 guardando su progreso. */
function pausarMovimientoCapituloDos(){
    if(!estadoCapituloDos.movimientoActivo)return;
    cancelAnimationFrame(estadoCapituloDos.rafId);
    estadoCapituloDos.rafId=null;
    estadoCapituloDos.movimientoRestante=estadoCapituloDos.movimientoDuracion*(1-estadoCapituloDos.movimientoProgreso);
    estadoCapituloDos.movimientoBase=estadoCapituloDos.movimientoProgreso;
}
/* Retoma el movimiento pausado del capítulo 2. */
function reanudarMovimientoCapituloDos(){
    if(!estadoCapituloDos.movimientoActivo||estadoCapituloDos.movimientoProgreso>=1)return;
    estadoCapituloDos.movimientoDuracion=estadoCapituloDos.movimientoRestante||estadoCapituloDos.movimientoDuracion;
    estadoCapituloDos.movimientoInicio=performance.now();
    estadoCapituloDos.rafId=requestAnimationFrame(animarMovimientoCapituloDos);
}
/* Activa la animación de celebración de Nadia en el capítulo 2. */
function iniciarSaltosCapituloDos(duracion){
    const e=obtenerElementosCapituloDos();
    if(!e.nadia)return;
    detenerMovimientoCapituloDos();
    e.nadia.classList.remove("nadia-hablando-dos");
    e.nadia.classList.add("nadia-celebrando-dos","nadia-saltando-dos");
    registrarTemporizadorCapituloDos("terminar-saltos",duracion,function(){
        e.nadia.classList.remove("nadia-saltando-dos");
    });
}
/* Desplaza a Nadia hacia la salida al cerrar el capítulo 2. */
function iniciarSalidaCapituloDos(duracion){
    const e=obtenerElementosCapituloDos();
    if(!e.visor||!e.nadia)return;
    e.nadia.classList.remove("nadia-saltando-dos","nadia-hablando-dos");
    const visorRect=e.visor.getBoundingClientRect(),nadiaRect=e.nadia.getBoundingClientRect(),salida=estadoCapituloDos.xActual+Math.max(360,visorRect.width-(nadiaRect.left-visorRect.left)+nadiaRect.width+180),duracionFinal=duracion==="uniforme"?obtenerDuracionUniformeCapituloDos(estadoCapituloDos.xActual,salida,3200):duracion;
    iniciarMovimientoCapituloDos(estadoCapituloDos.xActual,salida,duracionFinal,function(){
        if(e.nadia)e.nadia.classList.remove("nadia-celebrando-dos");
    });
}
const POSICION_INICIAL_NADIA_TRES=-170;
const VELOCIDAD_MOVIMIENTO_CAPITULO_TRES=0.05;
const secuenciaCapituloTres=[
{
    tipo:"narrador",personaje:"Narrador",texto:"Con el mapa marcando un nuevo punto, Nadia llegó a lo que alguna vez fue un valle dorado. Sin embargo, ante sus ojos no había más que un páramo naranja y polvoriento, donde el viento soplaba con un silbido triste. Allí, en medio de la nada, Nadia divisó a un único girasol que apenas lograba mantenerse en pie.",duracion:15000,movimiento:{
        desde:POSICION_INICIAL_NADIA_TRES,hasta:205,duracion:14600
    }
},
{
    tipo:"narrador",personaje:"Narrador",texto:"Nadia se acercó con pasos suaves, temiendo que el más mínimo ruido terminara por derribar a la flor. Al estar frente a ella, el girasol hizo un esfuerzo supremo por levantar su cabeza hacia Nadia. Un murmullo débil, como el roce de hojas secas, salió de su interior.",duracion:14500,movimiento:{
        desde:205,hasta:"girasol",duracion:13800
    }
},
{
    tipo:"girasol",personaje:"Girasol",texto:"Viajera... llegas justo a tiempo. Soy el último recuerdo de lo que alguna vez fue belleza. Si quieres que la vida regrese a este páramo, debes usar tus palabras para volver a pintarme en el aire. Escucha mi secreto...",duracion:10400,mostrarGirasol:true,hablaGirasol:true
},
{
    tipo:"girasol",personaje:"Girasol",texto:"No busco contarte historias, ni convencerte de grandes verdades. Mi misión es decirte que mis pétalos son ásperos al tacto, mi centro es oscuro como la tierra fértil y mi tallo es una línea larga y rugosa que busca el sol. Te doy detalles para que me veas sin usar tus ojos. ¿Qué tipo de texto soy?",duracion:11200,mostrarGirasol:true,hablaGirasol:true
},
{
    tipo:"nadia",personaje:"Nadia",texto:"Puedo verlo claramente... me estás dando las piezas de un rompecabezas visual. No estás narrando un hecho, estás dibujando tu forma con palabras exactas... ¡Ya lo sé! Eres el Texto Descriptivo, porque nos muestras la belleza en cada detalle.",duracion:9500,mostrarGirasol:true
},
{
    tipo:"narrador",personaje:"Narrador",texto:"En ese instante, un calor dorado brotó del mapa y envolvió al girasol. Sus pétalos recuperaron un color amarillo intenso y su tallo se irguió con fuerza. De la tierra seca empezaron a brotar nuevos brotes verdes, y Nadia supo que la esencia de la observación había regresado al bosque.",duracion:7200,mostrarGirasol:true,restaurarGirasol:true,fondoFinal:true,salto:{
        retraso:700,duracion:2550
    },salida:{
        retraso:4300
    }
}];
/* ===================================================== */
/* CAPITULO 3: EL GIRASOL DEL PARAMO                    */
/* ===================================================== */
/* Guarda el progreso dinámico del capítulo 3 para coordinar animación, audio y temporizadores. */
const estadoCapituloTres={
    activo:false,pausado:false,indice:0,rafId:null,movimientoActivo:false,movimientoInicio:0,movimientoDuracion:0,movimientoRestante:0,movimientoDesde:0,movimientoHasta:0,movimientoProgreso:0,movimientoBase:0,movimientoCallback:null,xActual:POSICION_INICIAL_NADIA_TRES,temporizadores:[],audioActual:null,esperaAudioCleanup:null
};
/* Reúne los elementos del DOM que intervienen en el capítulo 3. */
function obtenerElementosCapituloTres(){
    return{
        escena:document.getElementById("escena3"),visor:document.getElementById("visor3"),capaRestaurada:document.getElementById("capa-restaurada-capitulo-tres"),nadia:document.getElementById("nadia-escena-tres"),girasol:document.getElementById("girasol-escena"),girasolRestaurado:document.getElementById("girasol-restaurado-escena"),dialogo:document.getElementById("dialogo-historia-tres"),dialogoPersonaje:document.getElementById("dialogo-personaje-tres"),dialogoTexto:document.getElementById("dialogo-texto-tres"),botonInicio:document.getElementById("botonIniciarEscenaTres"),botonPausa:document.getElementById("botonPausaEscenaTres")
    };
}
/* Prepara la versión visual de Nadia para el capítulo 3. */
function prepararNadiaCapituloTresVisual(){
    prepararNadiaCapituloDos();
    const e=obtenerElementosCapituloTres();
    if(!e.nadia||e.nadia.dataset.nadiaPreparada==="true")return;
    const origen=document.querySelector("#nadia-escena .nadia-svg");
    if(!origen)return;
    const clon=origen.cloneNode(true);
    clon.classList.add("nadia-svg-capitulo-dos");
    e.nadia.insertBefore(clon,e.nadia.firstChild);
    e.nadia.dataset.nadiaPreparada="true";
    e.nadia.style.setProperty("--nadia-tres-x",POSICION_INICIAL_NADIA_TRES+"px");
}
/* Crea y precarga los audios utilizados en el capítulo 3. */
function prepararAudiosCapituloTres(){
    if(!audioHistoriaCapituloTresUno){
        audioHistoriaCapituloTresUno=new Audio("audio/historia1.mp3");
        audioHistoriaCapituloTresUno.preload="auto";
    }
    if(!audioHistoriaCapituloTresDos){
        audioHistoriaCapituloTresDos=new Audio("audio/historia2.mp3");
        audioHistoriaCapituloTresDos.preload="auto";
    }
    if(!audioHistoriaCapituloTresTres){
        audioHistoriaCapituloTresTres=new Audio("audio/historia3.mp3");
        audioHistoriaCapituloTresTres.preload="auto";
    }
    if(!audioGirasolCapituloTresUno){
        audioGirasolCapituloTresUno=new Audio("audio/girasol1.mp3");
        audioGirasolCapituloTresUno.preload="auto";
    }
    if(!audioGirasolCapituloTresDos){
        audioGirasolCapituloTresDos=new Audio("audio/girasol2.mp3");
        audioGirasolCapituloTresDos.preload="auto";
    }
    if(!audioNadiaCapituloTresUno){
        audioNadiaCapituloTresUno=new Audio("audio/nadia5.mp3");
        audioNadiaCapituloTresUno.preload="auto";
    }
    if(!audioPasosCapituloTres){
        audioPasosCapituloTres=new Audio("audio/pisadas3.mp3");
        audioPasosCapituloTres.preload="auto";
        audioPasosCapituloTres.loop=true;
        audioPasosCapituloTres.volume=.22;
    }
    if(!audioFinCapituloTres){
        audioFinCapituloTres=new Audio("audio/capitulo3fin.mp3");
        audioFinCapituloTres.preload="auto";
        audioFinCapituloTres.volume=.82;
    }
}
/* Devuelve el audio correspondiente al paso actual del capítulo 3. */
function obtenerAudioCapituloTres(indice){
    if(indice===0)return audioHistoriaCapituloTresUno;
    if(indice===1)return audioHistoriaCapituloTresDos;
    if(indice===2)return audioGirasolCapituloTresUno;
    if(indice===3)return audioGirasolCapituloTresDos;
    if(indice===4)return audioNadiaCapituloTresUno;
    if(indice===5)return audioHistoriaCapituloTresTres;
    return null;
}
/* Obtiene la duración efectiva del audio del capítulo 3. */
function obtenerDuracionAudioCapituloTres(indice,duracionFallback){
    const audio=obtenerAudioCapituloTres(indice);
    return audio&&Number.isFinite(audio.duration)&&audio.duration>0?Math.round(audio.duration*1000):duracionFallback;
}
/* Reproduce el audio principal del paso actual del capítulo 3. */
function reproducirAudioCapituloTres(indice){
    const audio=obtenerAudioCapituloTres(indice);
    if(!audio)return null;
    if(estadoCapituloTres.audioActual&&estadoCapituloTres.audioActual!==audio)detenerAudio(estadoCapituloTres.audioActual);
    estadoCapituloTres.audioActual=audio;
    detenerAudio(audio);
    reproducirAudio(audio);
    return audio;
}
/* Activa el efecto de pasos del capítulo 3. */
function reproducirPasosCapituloTres(){
    if(!audioPasosCapituloTres)return;
    reproducirAudio(audioPasosCapituloTres);
}
/* Detiene el efecto de pasos del capítulo 3. */
function detenerPasosCapituloTres(){
    detenerAudio(audioPasosCapituloTres);
}
/* Dispara el audio que acompaña el cierre del capítulo 3. */
function reproducirFinCapituloTres(){
    if(!audioFinCapituloTres)return;
    detenerAudio(audioFinCapituloTres);
    reproducirAudio(audioFinCapituloTres);
}
/* Detiene todos los audios asociados al capítulo 3. */
function detenerAudiosCapituloTres(){
    [audioHistoriaCapituloTresUno,audioHistoriaCapituloTresDos,audioHistoriaCapituloTresTres,audioGirasolCapituloTresUno,audioGirasolCapituloTresDos,audioNadiaCapituloTresUno,audioPasosCapituloTres,audioFinCapituloTres].forEach(function(audio){
        detenerAudio(audio);
    });
    estadoCapituloTres.audioActual=null;
}
/* Cancela los temporizadores pendientes del capítulo 3. */
function limpiarTemporizadoresCapituloTres(){
    limpiarEsperaAudio(estadoCapituloTres);
    estadoCapituloTres.temporizadores.forEach(function(temporizador){
        clearTimeout(temporizador.id);
    });
    estadoCapituloTres.temporizadores=[];
}
/* Espera al fin real del audio del capítulo 3 antes de avanzar. */
function esperarFinAudioCapituloTres(audio,retraso,accion,duracionFallback){
    esperarFinAudioReal(estadoCapituloTres,registrarTemporizadorCapituloTres,"espera-audio-cap3",audio,retraso,accion,duracionFallback);
}
/* Agenda una acción diferida dentro del capítulo 3. */
function registrarTemporizadorCapituloTres(nombre,espera,accion){
    const temporizador={
        nombre:nombre,restante:espera,inicio:performance.now(),accion:accion,id:null
    };
    temporizador.id=setTimeout(function(){
        estadoCapituloTres.temporizadores=estadoCapituloTres.temporizadores.filter(function(item){
            return item!==temporizador;
        });
        accion();
    },espera);
    estadoCapituloTres.temporizadores.push(temporizador);
}
/* Congela los temporizadores activos del capítulo 3. */
function pausarTemporizadoresCapituloTres(){
    estadoCapituloTres.temporizadores.forEach(function(temporizador){
        clearTimeout(temporizador.id);
        temporizador.id=null;
        temporizador.restante=Math.max(0,temporizador.restante-(performance.now()-temporizador.inicio));
    });
}
/* Retoma los temporizadores pausados del capítulo 3. */
function reanudarTemporizadoresCapituloTres(){
    estadoCapituloTres.temporizadores.forEach(function(temporizador){
        temporizador.inicio=performance.now();
        temporizador.id=setTimeout(function(){
            estadoCapituloTres.temporizadores=estadoCapituloTres.temporizadores.filter(function(item){
                return item!==temporizador;
            });
            temporizador.accion();
        },temporizador.restante);
    });
}
/* Oculta el cuadro de diálogo del capítulo 3. */
function ocultarDialogoCapituloTres(){
    const e=obtenerElementosCapituloTres();
    if(!e.dialogo)return;
    e.dialogo.classList.remove("dialogo-visible","dialogo-narrador","dialogo-nadia","dialogo-arbol","dialogo-cap3-superior","dialogo-cap3-inferior");
    e.dialogo.classList.add("dialogo-oculto");
    e.dialogo.style.setProperty("--punta-x","34px");
}
/* Calcula la mejor posición del diálogo del capítulo 3. */
function posicionarDialogoCapituloTres(tipo){
    const e=obtenerElementosCapituloTres();
    if(!e.dialogo||!e.visor)return;
    if(tipo==="narrador"){
        e.dialogo.classList.remove("dialogo-cap3-inferior");
        e.dialogo.classList.add("dialogo-cap3-superior");
        e.dialogo.style.setProperty("--punta-x","34px");
        return;
    }
    const objetivo=tipo==="nadia"?e.nadia:e.girasol,visorRect=e.visor.getBoundingClientRect();
    e.dialogo.classList.remove("dialogo-cap3-superior");
    e.dialogo.classList.add("dialogo-cap3-inferior");
    if(!objetivo){
        e.dialogo.style.setProperty("--punta-x","34px");
        return;
    }
    const rect=objetivo.getBoundingClientRect(),centro=(rect.left-visorRect.left)+(rect.width*.5),ancho=visorRect.width-36,punta=Math.min(ancho-28,Math.max(24,centro-18));
    e.dialogo.style.setProperty("--punta-x",punta+"px");
}
/* Muestra el diálogo correspondiente al paso actual del capítulo 3. */
function mostrarDialogoCapituloTres(tipo,personaje,texto){
    const e=obtenerElementosCapituloTres();
    if(!e.dialogo||!e.dialogoPersonaje||!e.dialogoTexto)return;
    const claseTipo=tipo==="girasol"?"arbol":tipo;
    e.dialogo.classList.remove("dialogo-oculto","dialogo-narrador","dialogo-nadia","dialogo-arbol","dialogo-cap3-superior","dialogo-cap3-inferior");
    e.dialogo.classList.add("dialogo-visible","dialogo-"+claseTipo);
    e.dialogoPersonaje.textContent=personaje;
    e.dialogoTexto.textContent=texto;
    posicionarDialogoCapituloTres(tipo);
}
/* Restablece el capítulo 3 antes de volver a reproducirlo. */
function reiniciarCapituloTres(){
    const e=obtenerElementosCapituloTres();
    limpiarTemporizadoresCapituloTres();
    cancelAnimationFrame(estadoCapituloTres.rafId);
    detenerAudiosCapituloTres();
    Object.assign(estadoCapituloTres,{
        activo:false,pausado:false,indice:0,rafId:null,movimientoActivo:false,movimientoInicio:0,movimientoDuracion:0,movimientoRestante:0,movimientoDesde:0,movimientoHasta:0,movimientoProgreso:0,movimientoBase:0,movimientoCallback:null,xActual:POSICION_INICIAL_NADIA_TRES,temporizadores:[],audioActual:null
    });
    ocultarDialogoCapituloTres();
    if(e.escena)e.escena.classList.remove("escena-pausada");
    if(e.visor)e.visor.classList.remove("capitulo-tres-restaurado");
    if(e.nadia){
        e.nadia.classList.remove("nadia-caminando-tres","nadia-hablando-tres","nadia-saltando-tres","nadia-celebrando-tres");
        e.nadia.style.setProperty("--nadia-tres-x",POSICION_INICIAL_NADIA_TRES+"px");
    }
    if(e.girasol){
        e.girasol.classList.remove("girasol-visible","girasol-hablando","girasol-restaurado");
        e.girasol.classList.add("girasol-oculto");
    }
    if(e.girasolRestaurado){
        e.girasolRestaurado.classList.remove("girasol-visible","girasol-restaurado");
        e.girasolRestaurado.classList.add("girasol-oculto");
    }
}
/* Calcula el punto al que Nadia debe acercarse junto al girasol. */
function obtenerDestinoGirasolCapituloTres(){
    const e=obtenerElementosCapituloTres();
    if(!e.visor||!e.nadia||!e.girasol)return 250;
    const visorRect=e.visor.getBoundingClientRect(),nadiaRect=e.nadia.getBoundingClientRect(),girasolRect=e.girasol.getBoundingClientRect(),destino=(girasolRect.left-visorRect.left)-(nadiaRect.width*1.08);
    return Math.max(180,Math.round(destino));
}
/* Calcula una duración de movimiento estable para el capítulo 3. */
function obtenerDuracionUniformeCapituloTres(desde,hasta,minimo){
    return Math.max(minimo||2600,Math.round(Math.abs(hasta-desde)/VELOCIDAD_MOVIMIENTO_CAPITULO_TRES));
}
/* Actualiza la posición de Nadia en el visor del capítulo 3. */
function actualizarPosicionNadiaCapituloTres(x){
    const e=obtenerElementosCapituloTres();
    estadoCapituloTres.xActual=x;
    if(e.nadia)e.nadia.style.setProperty("--nadia-tres-x",x+"px");
    if(e.dialogo&&e.dialogo.classList.contains("dialogo-visible")&&e.dialogo.classList.contains("dialogo-nadia"))posicionarDialogoCapituloTres("nadia");
}
/* Inicia un desplazamiento de Nadia dentro del capítulo 3. */
function iniciarMovimientoCapituloTres(desde,hasta,duracion,callback){
    const e=obtenerElementosCapituloTres(),destino=hasta==="girasol"?obtenerDestinoGirasolCapituloTres():hasta,duracionFinal=obtenerDuracionUniformeCapituloTres(desde,destino,duracion||2800);
    cancelAnimationFrame(estadoCapituloTres.rafId);
    estadoCapituloTres.movimientoActivo=true;
    estadoCapituloTres.movimientoInicio=performance.now();
    estadoCapituloTres.movimientoDuracion=duracionFinal;
    estadoCapituloTres.movimientoRestante=duracionFinal;
    estadoCapituloTres.movimientoDesde=desde;
    estadoCapituloTres.movimientoHasta=destino;
    estadoCapituloTres.movimientoProgreso=0;
    estadoCapituloTres.movimientoBase=0;
    estadoCapituloTres.movimientoCallback=callback||null;
    if(e.nadia)e.nadia.classList.add("nadia-caminando-tres");
    reproducirPasosCapituloTres();
    actualizarPosicionNadiaCapituloTres(desde);
    estadoCapituloTres.rafId=requestAnimationFrame(animarMovimientoCapituloTres);
}
/* Anima cuadro a cuadro el movimiento del capítulo 3. */
function animarMovimientoCapituloTres(){
    const e=obtenerElementosCapituloTres();
    if(!estadoCapituloTres.movimientoActivo||!estadoCapituloTres.activo||estadoCapituloTres.pausado)return;
    const avance=Math.min((performance.now()-estadoCapituloTres.movimientoInicio)/estadoCapituloTres.movimientoDuracion,1);
    estadoCapituloTres.movimientoProgreso=estadoCapituloTres.movimientoBase+(avance*(1-estadoCapituloTres.movimientoBase));
    const x=estadoCapituloTres.movimientoDesde+((estadoCapituloTres.movimientoHasta-estadoCapituloTres.movimientoDesde)*estadoCapituloTres.movimientoProgreso);
    actualizarPosicionNadiaCapituloTres(x);
    if(estadoCapituloTres.movimientoProgreso<1){
        estadoCapituloTres.rafId=requestAnimationFrame(animarMovimientoCapituloTres);
        return;
    }
    estadoCapituloTres.rafId=null;
    estadoCapituloTres.movimientoActivo=false;
    detenerPasosCapituloTres();
    if(e.nadia)e.nadia.classList.remove("nadia-caminando-tres");
    const callback=estadoCapituloTres.movimientoCallback;
    estadoCapituloTres.movimientoCallback=null;
    if(typeof callback==="function")callback();
}
/* Congela el movimiento actual del capítulo 3. */
function pausarMovimientoCapituloTres(){
    if(!estadoCapituloTres.movimientoActivo)return;
    cancelAnimationFrame(estadoCapituloTres.rafId);
    estadoCapituloTres.rafId=null;
    estadoCapituloTres.movimientoRestante=estadoCapituloTres.movimientoDuracion*(1-estadoCapituloTres.movimientoProgreso);
    estadoCapituloTres.movimientoBase=estadoCapituloTres.movimientoProgreso;
}
/* Retoma el movimiento pausado del capítulo 3. */
function reanudarMovimientoCapituloTres(){
    if(!estadoCapituloTres.movimientoActivo||estadoCapituloTres.movimientoProgreso>=1)return;
    estadoCapituloTres.movimientoDuracion=estadoCapituloTres.movimientoRestante||estadoCapituloTres.movimientoDuracion;
    estadoCapituloTres.movimientoInicio=performance.now();
    estadoCapituloTres.rafId=requestAnimationFrame(animarMovimientoCapituloTres);
}
/* Detiene el desplazamiento activo del capítulo 3. */
function detenerMovimientoCapituloTres(){
    const e=obtenerElementosCapituloTres();
    cancelAnimationFrame(estadoCapituloTres.rafId);
    estadoCapituloTres.rafId=null;
    estadoCapituloTres.movimientoActivo=false;
    estadoCapituloTres.movimientoCallback=null;
    detenerPasosCapituloTres();
    if(e.nadia)e.nadia.classList.remove("nadia-caminando-tres");
}
/* Ejecuta el paso actual del capítulo 3 y coordina su avance. */
function mostrarPasoCapituloTres(){
    const e=obtenerElementosCapituloTres();
    /* Si el capitulo ya no esta activo o se termino la secuencia, se fuerza el cierre limpio. */
    if(!estadoCapituloTres.activo||estadoCapituloTres.indice>=secuenciaCapituloTres.length){
        finalizarCapituloTres();
        return;
    }
    limpiarTemporizadoresCapituloTres();
    const paso=secuenciaCapituloTres[estadoCapituloTres.indice],
    esCierre=estadoCapituloTres.indice===secuenciaCapituloTres.length-1,
    pausaEntrePasos=estadoCapituloTres.indice===0?1250:estadoCapituloTres.indice===1?900:estadoCapituloTres.indice===2?350:estadoCapituloTres.indice===3?350:estadoCapituloTres.indice===4?500:0,
    audioPaso=obtenerAudioCapituloTres(estadoCapituloTres.indice),
    duracionBase=audioPaso?obtenerDuracionAudioCapituloTres(estadoCapituloTres.indice,paso.duracion):paso.duracion,
    retrasoNarracionFinal=esCierre&&paso.fondoFinal?420:0,
    duracionPaso=duracionBase+retrasoNarracionFinal,
    duracionMovimiento=paso.movimiento?duracionPaso+pausaEntrePasos:duracionPaso,
    retrasoSaltos=paso.salto?paso.salto.retraso:0,
    duracionSaltos=paso.salto?paso.salto.duracion:0,
    retrasoSalida=paso.salida?paso.salida.retraso:0;
    /* El visor cambia su aspecto segun si el girasol sigue marchito o ya fue restaurado. */
    mostrarDialogoCapituloTres(paso.tipo,paso.personaje,paso.texto);
    if(e.nadia)e.nadia.classList.toggle("nadia-hablando-tres",paso.tipo==="nadia");
    if(e.girasol){
        const visible=!!paso.mostrarGirasol||paso.tipo==="girasol";
        e.girasol.classList.toggle("girasol-visible",visible&&!paso.fondoFinal);
        e.girasol.classList.toggle("girasol-oculto",!visible||!!paso.fondoFinal);
        e.girasol.classList.toggle("girasol-hablando",!!paso.hablaGirasol);
        e.girasol.classList.toggle("girasol-restaurado",!!paso.restaurarGirasol);
    }
    if(e.girasolRestaurado){
        e.girasolRestaurado.classList.toggle("girasol-visible",!!paso.fondoFinal);
        e.girasolRestaurado.classList.toggle("girasol-oculto",!paso.fondoFinal);
    }
    if(e.visor)e.visor.classList.toggle("capitulo-tres-restaurado",!!paso.fondoFinal);
    if(!!paso.fondoFinal)reproducirFinCapituloTres();
    /* El ultimo audio del narrador se retrasa un poco para que el cambio visual respire antes de sonar. */
    if(audioPaso){
        if(retrasoNarracionFinal>0){
            estadoCapituloTres.audioActual=null;
            registrarTemporizadorCapituloTres("narrador-final-cap3",retrasoNarracionFinal,function(){
                if(!estadoCapituloTres.activo||estadoCapituloTres.indice!==secuenciaCapituloTres.length-1)return;
                reproducirAudioCapituloTres(estadoCapituloTres.indice);
            });
        }
        else reproducirAudioCapituloTres(estadoCapituloTres.indice);
    }
    else estadoCapituloTres.audioActual=null;
    if(paso.movimiento)iniciarMovimientoCapituloTres(paso.movimiento.desde,paso.movimiento.hasta,duracionMovimiento);
    else if(!paso.salida)detenerMovimientoCapituloTres();
    /* El siguiente paso espera al audio cuando existe para mantener texto, voz y animacion alineados. */
    if(estadoCapituloTres.indice<secuenciaCapituloTres.length-1){
        const avanzar=function(){
            estadoCapituloTres.indice+=1;
            mostrarPasoCapituloTres();
        };
        registrarTemporizadorCapituloTres("siguiente-paso",duracionPaso+pausaEntrePasos+250,avanzar);
    }
    if(paso.salto)registrarTemporizadorCapituloTres("saltos-cap3",retrasoSaltos,function(){
        iniciarSaltosCapituloTres(duracionSaltos);
    });
    if(paso.salida)registrarTemporizadorCapituloTres("salida-cap3",retrasoSalida,function(){
        iniciarSalidaCapituloTres("uniforme");
    });
    if(esCierre&&paso.salida){
        const duracionSalida=obtenerDuracionUniformeCapituloTres(estadoCapituloTres.xActual,estadoCapituloTres.xActual+520,2900);
        registrarTemporizadorCapituloTres("fin-escena",Math.max(retrasoSalida+duracionSalida,duracionPaso)+500,function(){
            marcarCapituloHistoriaComoCompletado("escena3");
            finalizarCapituloTres();
        });
    }
}
/* Activa la animación de saltos de Nadia en el capítulo 3. */
function iniciarSaltosCapituloTres(duracion){
    const e=obtenerElementosCapituloTres();
    if(!e.nadia)return;
    detenerMovimientoCapituloTres();
    e.nadia.classList.remove("nadia-hablando-tres");
    e.nadia.classList.add("nadia-celebrando-tres","nadia-saltando-tres");
    registrarTemporizadorCapituloTres("terminar-saltos-cap3",duracion,function(){
        e.nadia.classList.remove("nadia-saltando-tres");
    });
}
/* Envía a Nadia hacia la salida al finalizar el capítulo 3. */
function iniciarSalidaCapituloTres(duracion){
    const e=obtenerElementosCapituloTres();
    if(!e.visor||!e.nadia)return;
    e.nadia.classList.remove("nadia-saltando-tres","nadia-hablando-tres");
    const visorRect=e.visor.getBoundingClientRect(),nadiaRect=e.nadia.getBoundingClientRect(),salida=estadoCapituloTres.xActual+Math.max(360,visorRect.width-(nadiaRect.left-visorRect.left)+nadiaRect.width+210),duracionFinal=duracion==="uniforme"?obtenerDuracionUniformeCapituloTres(estadoCapituloTres.xActual,salida,2900):duracion;
    iniciarMovimientoCapituloTres(estadoCapituloTres.xActual,salida,duracionFinal,function(){
        if(e.nadia)e.nadia.classList.remove("nadia-celebrando-tres");
    });
}
/* Inicia el capítulo 3 y bloquea las demás escenas durante su reproducción. */
function iniciarEscenaCapituloTres(){
    const e=obtenerElementosCapituloTres();
    cerrarEscenasPausadas("escena3");
    if(!e.escena||estadoCapituloTres.activo||estadoCapituloTres.pausado||!puedeIniciarEscena("escena3"))return;
    prepararAudiosCapituloTres();
    prepararNadiaCapituloTresVisual();
    reiniciarCapituloTres();
    prepararNadiaCapituloTresVisual();
    bloquearInicioEscenas("escena3");
    estadoCapituloTres.activo=true;
    if(e.botonInicio)e.botonInicio.disabled=true;
    if(e.botonPausa){
        e.botonPausa.disabled=false;
        e.botonPausa.textContent="⏸ Pausar";
    }
    mostrarPasoCapituloTres();
}
/* Pausa o reanuda el capítulo 3 sin perder sincronía. */
function alternarPausaEscenaCapituloTres(){
    const e=obtenerElementosCapituloTres();
    if(!e.botonPausa||(!estadoCapituloTres.activo&&!estadoCapituloTres.pausado))return;
    /* La pausa detiene tiempo, movimiento y audio para que el dialogo no avance solo. */
    if(estadoCapituloTres.activo){
        estadoCapituloTres.activo=false;
        estadoCapituloTres.pausado=true;
        if(e.escena)e.escena.classList.add("escena-pausada");
        pausarTemporizadoresCapituloTres();
        pausarMovimientoCapituloTres();
        pausarAudio(estadoCapituloTres.audioActual);
        pausarAudio(audioPasosCapituloTres);
        pausarAudio(audioFinCapituloTres);
        liberarInicioEscenas("escena3");
        e.botonPausa.textContent="▶ Reanudar";
        return;
    }
    /* La reanudacion solo reactiva lo que seguia pendiente dentro del capitulo. */
    estadoCapituloTres.activo=true;
    estadoCapituloTres.pausado=false;
    if(e.escena)e.escena.classList.remove("escena-pausada");
    reanudarTemporizadoresCapituloTres();
    reanudarMovimientoCapituloTres();
    bloquearInicioEscenas("escena3");
    if(estadoCapituloTres.audioActual)reproducirAudio(estadoCapituloTres.audioActual);
    if(estadoCapituloTres.movimientoActivo)reproducirPasosCapituloTres();
    if(estadoCapituloTres.indice===5&&audioFinCapituloTres&&audioFinCapituloTres.paused&&audioFinCapituloTres.currentTime>0)reproducirAudio(audioFinCapituloTres);
    e.botonPausa.textContent="⏸ Pausar";
}
/* Cierra el capítulo 3 y restablece sus elementos visuales y de audio. */
function finalizarCapituloTres(){
    const e=obtenerElementosCapituloTres();
    limpiarTemporizadoresCapituloTres();
    cancelAnimationFrame(estadoCapituloTres.rafId);
    detenerAudiosCapituloTres();
    estadoCapituloTres.rafId=null;
    estadoCapituloTres.activo=false;
    estadoCapituloTres.pausado=false;
    estadoCapituloTres.movimientoActivo=false;
    if(e.escena)e.escena.classList.remove("escena-pausada");
    if(e.nadia)e.nadia.classList.remove("nadia-caminando-tres","nadia-hablando-tres","nadia-saltando-tres","nadia-celebrando-tres");
    if(e.girasol){
        e.girasol.classList.remove("girasol-hablando","girasol-visible","girasol-restaurado");
        e.girasol.classList.add("girasol-oculto");
    }
    if(e.girasolRestaurado){
        e.girasolRestaurado.classList.remove("girasol-visible","girasol-restaurado","girasol-hablando");
        e.girasolRestaurado.classList.add("girasol-oculto");
    }
    if(e.visor)e.visor.classList.remove("capitulo-tres-restaurado");
    if(e.botonInicio)e.botonInicio.disabled=false;
    if(e.botonPausa){
        e.botonPausa.disabled=true;
        e.botonPausa.textContent="⏸ Pausar";
    }
    liberarInicioEscenas("escena3");
}
const POSICION_INICIAL_NADIA_CUATRO=-170;
const VELOCIDAD_MOVIMIENTO_CAPITULO_CUATRO=0.048;
const secuenciaCapituloCuatro=[
{
    tipo:"narrador",personaje:"Narrador",texto:"Con el mapa brillando más que nunca, Nadia avanzó hacia una parte del bosque que se veía diferente. Los colores comenzaban a desaparecer y los árboles lucían apagados, mientras el aire se sentía quieto, como si algo faltara. El mapa vibraba con suavidad, indicando que la última esencia estaba muy cerca.",duracion:14500,movimiento:{
        desde:POSICION_INICIAL_NADIA_CUATRO,hasta:220,duracion:14000
    }
},
{
    tipo:"narrador",personaje:"Narrador",texto:"De pronto, un pequeño aleteo rompió el silencio. Nadia levantó la mirada y vio descender a un pequeño pájaro de plumas oscuras, con ojos grandes y brillantes. El ave se posó frente a ella, observándola con atención.",duracion:9000,movimiento:{
        desde:220,hasta:"ave",duracion:8400
    },mostrarAve:true
},
{
    tipo:"ave",personaje:"Ave",texto:"Hola, Nadia. Este lugar necesita algo muy importante. Aquí no basta con imaginar ni con describir lo que vemos. Para que el bosque recupere su luz, necesitamos entender lo que es real. Si quieres ayudar, tendrás que pensar con claridad. Escucha mi enigma…",duracion:9200,mostrarAve:true,hablaAve:true
},
{
    tipo:"ave",personaje:"Ave",texto:"No cuento historias para entretener, ni describo cómo se ven las cosas. Yo explico, informo y organizo las ideas para que todos puedan entender. Hablo de hechos y comparto conocimiento de forma clara y ordenada. ¿Qué tipo de texto soy?",duracion:9200,mostrarAve:true,hablaAve:true
},
{
    tipo:"narrador",personaje:"Narrador",texto:"Nadia respiró hondo y observó a su alrededor. Todo parecía tener sentido ahora.",duracion:4200,mostrarAve:true
},
{
    tipo:"nadia",personaje:"Nadia",texto:"Ya entiendo… aquí no se trata de imaginar ni solo de observar. Se trata de aprender y comprender la realidad. ¡Ya lo sé! Eres el texto expositivo, porque explicas la información de forma clara para que todos podamos entender.",duracion:9200,mostrarAve:true
},
{
    tipo:"narrador",personaje:"Narrador",texto:"En ese momento, el pequeño pájaro abrió sus alas y un viento suave recorrió el bosque. Poco a poco, el color comenzó a regresar. Los árboles se llenaron de verde, las flores despertaron y el bosque volvió a la vida. El mapa brilló intensamente: todas las esencias habían sido recuperadas.",duracion:7600,mostrarAve:true,restaurarAve:true,fondoFinal:true
},
{
    tipo:"narrador",personaje:"Narrador",texto:"Nadia sonrió, sabiendo que había cumplido su misión.",duracion:3600,mostrarAve:true,restaurarAve:true,celebrarAve:true,salto:{
        retraso:300,duracion:2550
    },salida:{
        retraso:3400
    }
}];
/* ===================================================== */
/* CAPITULO 4: EL AVE DEL CONOCIMIENTO                  */
/* ===================================================== */
/* Conserva el estado del capítulo 4 para que pueda pausarse y continuar sin perder sincronía. */
const estadoCapituloCuatro={
    activo:false,pausado:false,indice:0,rafId:null,movimientoActivo:false,movimientoInicio:0,movimientoDuracion:0,movimientoRestante:0,movimientoDesde:0,movimientoHasta:0,movimientoProgreso:0,movimientoBase:0,movimientoCallback:null,xActual:POSICION_INICIAL_NADIA_CUATRO,temporizadores:[],audioActual:null,esperaAudioCleanup:null
};
/* Define la versión activa del capítulo 4 con los tiempos finales usados en la escena visible. */
const secuenciaCapituloCuatroActiva=[
{
    tipo:"narrador",personaje:"Narrador",texto:"Con el mapa brillando más que nunca, Nadia avanzó hacia una parte del bosque que se veía diferente. Los colores comenzaban a desaparecer y los árboles lucían apagados, mientras el aire se sentía quieto, como si algo faltara. El mapa vibraba con suavidad, indicando que la última esencia estaba muy cerca.",duracion:10500,movimiento:{
        desde:POSICION_INICIAL_NADIA_CUATRO,hasta:180,duracion:10200
    }
},
{
    tipo:"narrador",personaje:"Narrador",texto:"De pronto, un pequeño aleteo rompió el silencio. Nadia levantó la mirada y vio descender a un pequeño pájaro de plumas oscuras, con ojos grandes y brillantes. El ave se posó frente a ella, observándola con atención.",duracion:8200,movimiento:{
        desde:180,hasta:"ave",duracion:7600
    },mostrarAve:true
},
{
    tipo:"ave",personaje:"Ave",texto:"Hola, Nadia. Este lugar necesita algo muy importante. Aquí no basta con imaginar ni con describir lo que vemos. Para que el bosque recupere su luz, necesitamos entender lo que es real. Si quieres ayudar, tendrás que pensar con claridad. Escucha mi enigma…",duracion:9200,mostrarAve:true,hablaAve:true
},
{
    tipo:"ave",personaje:"Ave",texto:"No cuento historias para entretener, ni describo cómo se ven las cosas. Yo explico, informo y organizo las ideas para que todos puedan entender. Hablo de hechos y comparto conocimiento de forma clara y ordenada. ¿Qué tipo de texto soy?",duracion:9200,mostrarAve:true,hablaAve:true
},
{
    tipo:"narrador",personaje:"Narrador",texto:"Nadia respiró hondo y observó a su alrededor. Todo parecía tener sentido ahora.",duracion:4200,mostrarAve:true
},
{
    tipo:"nadia",personaje:"Nadia",texto:"Ya entiendo… aquí no se trata de imaginar ni solo de observar. Se trata de aprender y comprender la realidad. ¡Ya lo sé! Eres el texto expositivo, porque explicas la información de forma clara para que todos podamos entender.",duracion:9200,mostrarAve:true
},
{
    tipo:"narrador",personaje:"Narrador",texto:"En ese momento, el pequeño pájaro abrió sus alas y un viento suave recorrió el bosque. Poco a poco, el color comenzó a regresar. Los árboles se llenaron de verde, las flores despertaron y el bosque volvió a la vida. El mapa brilló intensamente: todas las esencias habían sido recuperadas.",duracion:9800,mostrarAve:true,restaurarAve:true,fondoFinal:true,celebrarAve:true,salto:{
        retraso:900,duracion:2550
    },salida:{
        retraso:3950
    }
}];
/* Reúne los elementos del DOM usados por el capítulo 4. */
function obtenerElementosCapituloCuatro(){
    return{
        escena:document.getElementById("escena4"),visor:document.getElementById("visor4"),nadia:document.getElementById("nadia-escena-cuatro"),ave:document.getElementById("ave-escena"),dialogo:document.getElementById("dialogo-historia-cuatro"),dialogoPersonaje:document.getElementById("dialogo-personaje-cuatro"),dialogoTexto:document.getElementById("dialogo-texto-cuatro"),botonInicio:document.getElementById("botonIniciarEscenaCuatro"),botonPausa:document.getElementById("botonPausaEscenaCuatro")
    };
}
/* Prepara la versión visual de Nadia para el capítulo 4. */
function prepararNadiaCapituloCuatroVisual(){
    prepararNadiaCapituloDos();
    const e=obtenerElementosCapituloCuatro();
    if(!e.nadia||e.nadia.dataset.nadiaPreparada==="true")return;
    const origen=document.querySelector("#nadia-escena .nadia-svg");
    if(!origen)return;
    const clon=origen.cloneNode(true);
    clon.classList.add("nadia-svg-capitulo-dos");
    e.nadia.insertBefore(clon,e.nadia.firstChild);
    e.nadia.dataset.nadiaPreparada="true";
    e.nadia.style.setProperty("--nadia-cuatro-x",POSICION_INICIAL_NADIA_CUATRO+"px");
}
/* Crea y precarga los audios del capítulo 4. */
function prepararAudiosCapituloCuatro(){
    if(!audioHistoriaCapituloCuatroUno){
        audioHistoriaCapituloCuatroUno=new Audio("audio/historia4-1.mp3");
        audioHistoriaCapituloCuatroUno.preload="auto";
    }
    if(!audioHistoriaCapituloCuatroDos){
        audioHistoriaCapituloCuatroDos=new Audio("audio/historia4-2.mp3");
        audioHistoriaCapituloCuatroDos.preload="auto";
    }
    if(!audioHistoriaCapituloCuatroTres){
        audioHistoriaCapituloCuatroTres=new Audio("audio/historia4-3.mp3");
        audioHistoriaCapituloCuatroTres.preload="auto";
    }
    if(!audioHistoriaCapituloCuatroCuatro){
        audioHistoriaCapituloCuatroCuatro=new Audio("audio/historia4-4.mp3");
        audioHistoriaCapituloCuatroCuatro.preload="auto";
    }
    if(!audioAveCapituloCuatroUno){
        audioAveCapituloCuatroUno=new Audio("audio/ave1.mp3");
        audioAveCapituloCuatroUno.preload="auto";
    }
    if(!audioAveCapituloCuatroDos){
        audioAveCapituloCuatroDos=new Audio("audio/ave2.mp3");
        audioAveCapituloCuatroDos.preload="auto";
    }
    if(!audioNadiaCapituloCuatroUno){
        audioNadiaCapituloCuatroUno=new Audio("audio/nadia6.mp3");
        audioNadiaCapituloCuatroUno.preload="auto";
    }
    if(!audioAleteoCapituloCuatro){
        audioAleteoCapituloCuatro=new Audio("audio/aleteo.mp3");
        audioAleteoCapituloCuatro.preload="auto";
        audioAleteoCapituloCuatro.loop=true;
        audioAleteoCapituloCuatro.volume=.18;
    }
    if(!audioPasosCapituloTres){
        audioPasosCapituloTres=new Audio("audio/pisadas3.mp3");
        audioPasosCapituloTres.preload="auto";
        audioPasosCapituloTres.loop=true;
        audioPasosCapituloTres.volume=.22;
    }
}
/* Devuelve el audio correspondiente al paso actual del capítulo 4. */
function obtenerAudioCapituloCuatro(indice){
    if(indice===0)return audioHistoriaCapituloCuatroUno;
    if(indice===1)return audioHistoriaCapituloCuatroDos;
    if(indice===2)return audioAveCapituloCuatroUno;
    if(indice===3)return audioAveCapituloCuatroDos;
    if(indice===4)return audioHistoriaCapituloCuatroTres;
    if(indice===5)return audioNadiaCapituloCuatroUno;
    if(indice===6)return audioHistoriaCapituloCuatroCuatro;
    return null;
}
/* Calcula la duración efectiva del audio del capítulo 4. */
function obtenerDuracionAudioCapituloCuatro(indice,duracionFallback){
    const audio=obtenerAudioCapituloCuatro(indice);
    return audio&&Number.isFinite(audio.duration)&&audio.duration>0?Math.round(audio.duration*1000):duracionFallback;
}
/* Reproduce el audio principal del capítulo 4. */
function reproducirAudioCapituloCuatro(indice){
    const audio=obtenerAudioCapituloCuatro(indice);
    if(!audio)return null;
    if(estadoCapituloCuatro.audioActual&&estadoCapituloCuatro.audioActual!==audio)detenerAudio(estadoCapituloCuatro.audioActual);
    estadoCapituloCuatro.audioActual=audio;
    detenerAudio(audio);
    reproducirAudio(audio);
    return audio;
}
/* Activa el efecto de pasos del capítulo 4. */
function reproducirPasosCapituloCuatro(){
    if(!audioPasosCapituloTres)return;
    reproducirAudio(audioPasosCapituloTres);
}
/* Detiene el efecto de pasos del capítulo 4. */
function detenerPasosCapituloCuatro(){
    detenerAudio(audioPasosCapituloTres);
}
/* Activa el sonido de aleteo del ave durante el capítulo 4. */
function reproducirAleteoCapituloCuatro(){
    if(!audioAleteoCapituloCuatro)return;
    reproducirAudio(audioAleteoCapituloCuatro);
}
/* Detiene el sonido de aleteo del capítulo 4. */
function detenerAleteoCapituloCuatro(){
    detenerAudio(audioAleteoCapituloCuatro);
}
/* Apaga el ambiente sonoro del cierre del capítulo 4. */
function detenerAmbienteFinalCapituloCuatro(){
    if(audioFinCapituloTres){
        audioFinCapituloTres.volume=.82;
        detenerAudio(audioFinCapituloTres);
    }
}
/* Activa el ambiente sonoro que acompaña el final del capítulo 4. */
function reproducirAmbienteFinalCapituloCuatro(){
    prepararAudiosCapituloTres();
    if(!audioFinCapituloTres)return;
    audioFinCapituloTres.volume=.3;
    detenerAudio(audioFinCapituloTres);
    reproducirAudio(audioFinCapituloTres);
}
/* Detiene todos los audios asociados al capítulo 4. */
function detenerAudiosCapituloCuatro(){
    [audioHistoriaCapituloCuatroUno,audioHistoriaCapituloCuatroDos,audioHistoriaCapituloCuatroTres,audioHistoriaCapituloCuatroCuatro,audioAveCapituloCuatroUno,audioAveCapituloCuatroDos,audioNadiaCapituloCuatroUno,audioAleteoCapituloCuatro,audioPasosCapituloTres].forEach(function(audio){
        detenerAudio(audio);
    });
    detenerAmbienteFinalCapituloCuatro();
    estadoCapituloCuatro.audioActual=null;
}
/* Cancela los temporizadores activos del capítulo 4. */
function limpiarTemporizadoresCapituloCuatro(){
    limpiarEsperaAudio(estadoCapituloCuatro);
    estadoCapituloCuatro.temporizadores.forEach(function(temporizador){
        clearTimeout(temporizador.id);
    });
    estadoCapituloCuatro.temporizadores=[];
}
/* Espera al fin real del audio del capítulo 4 antes de continuar. */
function esperarFinAudioCapituloCuatro(audio,retraso,accion,duracionFallback){
    esperarFinAudioReal(estadoCapituloCuatro,registrarTemporizadorCapituloCuatro,"espera-audio-cap4",audio,retraso,accion,duracionFallback);
}
/* Programa una acción diferida dentro del capítulo 4. */
function registrarTemporizadorCapituloCuatro(nombre,espera,accion){
    const temporizador={
        nombre:nombre,restante:espera,inicio:performance.now(),accion:accion,id:null
    };
    temporizador.id=setTimeout(function(){
        estadoCapituloCuatro.temporizadores=estadoCapituloCuatro.temporizadores.filter(function(item){
            return item!==temporizador;
        });
        accion();
    },espera);
    estadoCapituloCuatro.temporizadores.push(temporizador);
}
/* Congela los temporizadores del capítulo 4. */
function pausarTemporizadoresCapituloCuatro(){
    estadoCapituloCuatro.temporizadores.forEach(function(temporizador){
        clearTimeout(temporizador.id);
        temporizador.id=null;
        temporizador.restante=Math.max(0,temporizador.restante-(performance.now()-temporizador.inicio));
    });
}
/* Retoma los temporizadores pausados del capítulo 4. */
function reanudarTemporizadoresCapituloCuatro(){
    estadoCapituloCuatro.temporizadores.forEach(function(temporizador){
        temporizador.inicio=performance.now();
        temporizador.id=setTimeout(function(){
            estadoCapituloCuatro.temporizadores=estadoCapituloCuatro.temporizadores.filter(function(item){
                return item!==temporizador;
            });
            temporizador.accion();
        },temporizador.restante);
    });
}
/* Oculta el cuadro de diálogo del capítulo 4. */
function ocultarDialogoCapituloCuatro(){
    const e=obtenerElementosCapituloCuatro();
    if(!e.dialogo)return;
    e.dialogo.classList.remove("dialogo-visible","dialogo-narrador","dialogo-nadia","dialogo-arbol","dialogo-cap4-superior","dialogo-cap4-inferior");
    e.dialogo.classList.add("dialogo-oculto");
    e.dialogo.style.setProperty("--punta-x","34px");
}
/* Ajusta la posición del diálogo del capítulo 4 dentro del visor. */
function posicionarDialogoCapituloCuatro(tipo,indice){
    const e=obtenerElementosCapituloCuatro();
    if(!e.dialogo||!e.visor)return;
    const narradorFinal=tipo==="narrador"&&indice===secuenciaCapituloCuatroActiva.length-1;
    if(tipo==="narrador"&&!narradorFinal){
        e.dialogo.classList.remove("dialogo-cap4-inferior","dialogo-cap4-final-inferior");
        e.dialogo.classList.add("dialogo-cap4-superior");
        e.dialogo.style.setProperty("--punta-x","34px");
        return;
    }
    if(tipo==="narrador"&&narradorFinal){
        e.dialogo.classList.remove("dialogo-cap4-superior");
        e.dialogo.classList.add("dialogo-cap4-inferior","dialogo-cap4-final-inferior");
        e.dialogo.style.setProperty("--punta-x","34px");
        return;
    }
    const objetivo=tipo==="nadia"?e.nadia:e.ave,visorRect=e.visor.getBoundingClientRect();
    e.dialogo.classList.remove("dialogo-cap4-superior","dialogo-cap4-final-inferior");
    e.dialogo.classList.add("dialogo-cap4-inferior");
    if(!objetivo){
        e.dialogo.style.setProperty("--punta-x","34px");
        return;
    }
    const rect=objetivo.getBoundingClientRect(),centro=(rect.left-visorRect.left)+(rect.width*.5),ancho=visorRect.width-36,punta=Math.min(ancho-28,Math.max(24,centro-18));
    e.dialogo.style.setProperty("--punta-x",punta+"px");
}
/* Muestra el diálogo del paso actual del capítulo 4. */
function mostrarDialogoCapituloCuatro(tipo,personaje,texto,indice){
    const e=obtenerElementosCapituloCuatro();
    if(!e.dialogo||!e.dialogoPersonaje||!e.dialogoTexto)return;
    const claseTipo=tipo==="ave"?"arbol":tipo;
    e.dialogo.classList.remove("dialogo-oculto","dialogo-narrador","dialogo-nadia","dialogo-arbol","dialogo-cap4-superior","dialogo-cap4-inferior","dialogo-cap4-final-inferior");
    e.dialogo.classList.add("dialogo-visible","dialogo-"+claseTipo);
    e.dialogoPersonaje.textContent=personaje;
    e.dialogoTexto.textContent=texto;
    posicionarDialogoCapituloCuatro(tipo,indice);
}
/* Restablece el estado lógico y visual del capítulo 4. */
function reiniciarCapituloCuatro(){
    const e=obtenerElementosCapituloCuatro();
    limpiarTemporizadoresCapituloCuatro();
    cancelAnimationFrame(estadoCapituloCuatro.rafId);
    detenerAudiosCapituloCuatro();
    Object.assign(estadoCapituloCuatro,{
        activo:false,pausado:false,indice:0,rafId:null,movimientoActivo:false,movimientoInicio:0,movimientoDuracion:0,movimientoRestante:0,movimientoDesde:0,movimientoHasta:0,movimientoProgreso:0,movimientoBase:0,movimientoCallback:null,xActual:POSICION_INICIAL_NADIA_CUATRO,temporizadores:[],audioActual:null
    });
    ocultarDialogoCapituloCuatro();
    if(e.escena)e.escena.classList.remove("escena-pausada");
    if(e.visor)e.visor.classList.remove("capitulo-cuatro-restaurado");
    if(e.nadia){
        e.nadia.classList.remove("nadia-caminando-cuatro","nadia-hablando-cuatro","nadia-saltando-cuatro","nadia-celebrando-cuatro");
        e.nadia.style.setProperty("--nadia-cuatro-x",POSICION_INICIAL_NADIA_CUATRO+"px");
    }
    if(e.ave){
        e.ave.classList.remove("ave-visible","ave-hablando","ave-restaurada","ave-celebrando","ave-saliendo");
        e.ave.classList.add("ave-oculta");
    }
}
/* Calcula el punto al que Nadia debe acercarse para hablar con el ave. */
function obtenerDestinoAveCapituloCuatro(){
    const e=obtenerElementosCapituloCuatro();
    if(!e.visor||!e.nadia||!e.ave)return 280;
    const visorRect=e.visor.getBoundingClientRect(),nadiaRect=e.nadia.getBoundingClientRect(),aveRect=e.ave.getBoundingClientRect(),destino=(aveRect.left-visorRect.left)-(nadiaRect.width*1.22)-16;
    return Math.max(260,Math.round(destino));
}
/* Calcula una duración uniforme para los movimientos del capítulo 4. */
function obtenerDuracionUniformeCapituloCuatro(desde,hasta,minimo){
    return Math.max(minimo||2500,Math.round(Math.abs(hasta-desde)/VELOCIDAD_MOVIMIENTO_CAPITULO_CUATRO));
}
/* Actualiza la posición de Nadia y reajusta el diálogo en el capítulo 4. */
function actualizarPosicionNadiaCapituloCuatro(x){
    const e=obtenerElementosCapituloCuatro();
    estadoCapituloCuatro.xActual=x;
    if(e.nadia)e.nadia.style.setProperty("--nadia-cuatro-x",x+"px");
    if(e.dialogo&&e.dialogo.classList.contains("dialogo-visible")&&e.dialogo.classList.contains("dialogo-nadia"))posicionarDialogoCapituloCuatro("nadia");
}
/* Configura un desplazamiento de Nadia dentro del capítulo 4. */
function iniciarMovimientoCapituloCuatro(desde,hasta,duracion,callback){
    const e=obtenerElementosCapituloCuatro(),destino=hasta==="ave"?obtenerDestinoAveCapituloCuatro():hasta,duracionFinal=obtenerDuracionUniformeCapituloCuatro(desde,destino,duracion||2600);
    cancelAnimationFrame(estadoCapituloCuatro.rafId);
    estadoCapituloCuatro.movimientoActivo=true;
    estadoCapituloCuatro.movimientoInicio=performance.now();
    estadoCapituloCuatro.movimientoDuracion=duracionFinal;
    estadoCapituloCuatro.movimientoRestante=duracionFinal;
    estadoCapituloCuatro.movimientoDesde=desde;
    estadoCapituloCuatro.movimientoHasta=destino;
    estadoCapituloCuatro.movimientoProgreso=0;
    estadoCapituloCuatro.movimientoBase=0;
    estadoCapituloCuatro.movimientoCallback=callback||null;
    if(e.nadia)e.nadia.classList.add("nadia-caminando-cuatro");
    reproducirPasosCapituloCuatro();
    actualizarPosicionNadiaCapituloCuatro(desde);
    estadoCapituloCuatro.rafId=requestAnimationFrame(animarMovimientoCapituloCuatro);
}
/* Anima cuadro a cuadro el movimiento del capítulo 4. */
function animarMovimientoCapituloCuatro(){
    const e=obtenerElementosCapituloCuatro();
    if(!estadoCapituloCuatro.movimientoActivo||!estadoCapituloCuatro.activo||estadoCapituloCuatro.pausado)return;
    const avance=Math.min((performance.now()-estadoCapituloCuatro.movimientoInicio)/estadoCapituloCuatro.movimientoDuracion,1);
    estadoCapituloCuatro.movimientoProgreso=estadoCapituloCuatro.movimientoBase+(avance*(1-estadoCapituloCuatro.movimientoBase));
    const x=estadoCapituloCuatro.movimientoDesde+((estadoCapituloCuatro.movimientoHasta-estadoCapituloCuatro.movimientoDesde)*estadoCapituloCuatro.movimientoProgreso);
    actualizarPosicionNadiaCapituloCuatro(x);
    if(estadoCapituloCuatro.movimientoProgreso<1){
        estadoCapituloCuatro.rafId=requestAnimationFrame(animarMovimientoCapituloCuatro);
        return;
    }
    estadoCapituloCuatro.rafId=null;
    estadoCapituloCuatro.movimientoActivo=false;
    detenerPasosCapituloCuatro();
    if(e.nadia)e.nadia.classList.remove("nadia-caminando-cuatro");
    const callback=estadoCapituloCuatro.movimientoCallback;
    estadoCapituloCuatro.movimientoCallback=null;
    if(typeof callback==="function")callback();
}
/* Congela el movimiento actual del capítulo 4. */
function pausarMovimientoCapituloCuatro(){
    if(!estadoCapituloCuatro.movimientoActivo)return;
    cancelAnimationFrame(estadoCapituloCuatro.rafId);
    estadoCapituloCuatro.rafId=null;
    estadoCapituloCuatro.movimientoRestante=estadoCapituloCuatro.movimientoDuracion*(1-estadoCapituloCuatro.movimientoProgreso);
    estadoCapituloCuatro.movimientoBase=estadoCapituloCuatro.movimientoProgreso;
}
/* Retoma el movimiento pausado del capítulo 4. */
function reanudarMovimientoCapituloCuatro(){
    if(!estadoCapituloCuatro.movimientoActivo||estadoCapituloCuatro.movimientoProgreso>=1)return;
    estadoCapituloCuatro.movimientoDuracion=estadoCapituloCuatro.movimientoRestante||estadoCapituloCuatro.movimientoDuracion;
    estadoCapituloCuatro.movimientoInicio=performance.now();
    estadoCapituloCuatro.rafId=requestAnimationFrame(animarMovimientoCapituloCuatro);
}
/* Detiene el movimiento en curso del capítulo 4. */
function detenerMovimientoCapituloCuatro(){
    const e=obtenerElementosCapituloCuatro();
    cancelAnimationFrame(estadoCapituloCuatro.rafId);
    estadoCapituloCuatro.rafId=null;
    estadoCapituloCuatro.movimientoActivo=false;
    estadoCapituloCuatro.movimientoCallback=null;
    detenerPasosCapituloCuatro();
    if(e.nadia)e.nadia.classList.remove("nadia-caminando-cuatro");
}
/* Ejecuta el paso actual del capítulo 4 y prepara la transición al siguiente. */
function mostrarPasoCapituloCuatro(){
    const e=obtenerElementosCapituloCuatro();
    /* El capitulo termina si ya no esta activo o si todos los pasos fueron reproducidos. */
    if(!estadoCapituloCuatro.activo||estadoCapituloCuatro.indice>=secuenciaCapituloCuatroActiva.length){
        finalizarCapituloCuatro();
        return;
    }
    limpiarTemporizadoresCapituloCuatro();
    const paso=secuenciaCapituloCuatroActiva[estadoCapituloCuatro.indice],
    esCierre=estadoCapituloCuatro.indice===secuenciaCapituloCuatroActiva.length-1,
    pausaEntrePasos=estadoCapituloCuatro.indice===0?800:estadoCapituloCuatro.indice===1?950:estadoCapituloCuatro.indice===2?420:estadoCapituloCuatro.indice===3?420:estadoCapituloCuatro.indice===4?520:estadoCapituloCuatro.indice===5?520:350,
    audioPaso=obtenerAudioCapituloCuatro(estadoCapituloCuatro.indice),
    duracionBase=audioPaso?obtenerDuracionAudioCapituloCuatro(estadoCapituloCuatro.indice,paso.duracion):paso.duracion,
    duracionPaso=duracionBase,
    duracionMovimiento=paso.movimiento?duracionPaso+pausaEntrePasos:duracionPaso,
    retrasoSaltos=paso.salto?paso.salto.retraso:0,
    duracionSaltos=paso.salto?paso.salto.duracion:0,
    retrasoSalida=paso.salida?paso.salida.retraso:0;
    /* El ave cambia entre visible, hablante, restaurada o celebrando segun el paso actual. */
    mostrarDialogoCapituloCuatro(paso.tipo,paso.personaje,paso.texto,estadoCapituloCuatro.indice);
    if(e.nadia){
        e.nadia.classList.toggle("nadia-hablando-cuatro",paso.tipo==="nadia");
        if(!esCierre)e.nadia.classList.remove("nadia-celebrando-cuatro");
    }
    if(e.ave){
        const visible=!!paso.mostrarAve||paso.tipo==="ave";
        e.ave.classList.toggle("ave-visible",visible);
        e.ave.classList.toggle("ave-oculta",!visible);
        e.ave.classList.toggle("ave-hablando",!!paso.hablaAve);
        e.ave.classList.toggle("ave-restaurada",!!paso.restaurarAve);
        e.ave.classList.toggle("ave-celebrando",!!paso.celebrarAve||!!paso.restaurarAve&&esCierre);
        if(!visible)detenerAleteoCapituloCuatro();
        else if(!e.ave.classList.contains("ave-saliendo"))reproducirAleteoCapituloCuatro();
        e.ave.classList.toggle("ave-saliendo",false);
    }
    if(e.visor)e.visor.classList.toggle("capitulo-cuatro-restaurado",!!paso.fondoFinal||!!paso.restaurarAve&&estadoCapituloCuatro.indice>=6);
    /* El ambiente final solo debe sonar en el momento restaurado para reforzar el cierre del capitulo. */
    if(estadoCapituloCuatro.indice===6)reproducirAmbienteFinalCapituloCuatro();
    else detenerAmbienteFinalCapituloCuatro();
    if(audioPaso)reproducirAudioCapituloCuatro(estadoCapituloCuatro.indice);
    else estadoCapituloCuatro.audioActual=null;
    if(paso.movimiento)iniciarMovimientoCapituloCuatro(paso.movimiento.desde,paso.movimiento.hasta,duracionMovimiento);
    else if(!paso.salida)detenerMovimientoCapituloCuatro();
    /* Igual que en otros capitulos, la voz manda el avance cuando existe audio asociado. */
    if(estadoCapituloCuatro.indice<secuenciaCapituloCuatroActiva.length-1){
        const avanzar=function(){
            estadoCapituloCuatro.indice+=1;
            mostrarPasoCapituloCuatro();
        };
        registrarTemporizadorCapituloCuatro("siguiente-paso",duracionPaso+pausaEntrePasos+250,avanzar);
    }
    if(paso.salto)registrarTemporizadorCapituloCuatro("saltos-cap4",retrasoSaltos,function(){
        iniciarSaltosCapituloCuatro(duracionSaltos);
    });
    if(paso.salida)registrarTemporizadorCapituloCuatro("salida-cap4",retrasoSalida,function(){
        iniciarSalidaCapituloCuatro("uniforme");
    });
    if(esCierre){
        const duracionSalida=paso.salida?obtenerDuracionUniformeCapituloCuatro(estadoCapituloCuatro.xActual,estadoCapituloCuatro.xActual+520,3000):0;
        registrarTemporizadorCapituloCuatro("fin-escena",Math.max(duracionPaso,retrasoSalida+duracionSalida)+700,function(){
            marcarCapituloHistoriaComoCompletado("escena4");
            finalizarCapituloCuatro();
        });
    }
}
/* Inicia el capítulo 4 y bloquea las demás escenas mientras corre. */
function iniciarEscenaCapituloCuatro(){
    const e=obtenerElementosCapituloCuatro();
    cerrarEscenasPausadas("escena4");
    if(!e.escena||estadoCapituloCuatro.activo||estadoCapituloCuatro.pausado||!puedeIniciarEscena("escena4"))return;
    prepararAudiosCapituloCuatro();
    prepararNadiaCapituloCuatroVisual();
    reiniciarCapituloCuatro();
    prepararNadiaCapituloCuatroVisual();
    bloquearInicioEscenas("escena4");
    estadoCapituloCuatro.activo=true;
    if(e.botonInicio)e.botonInicio.disabled=true;
    if(e.botonPausa){
        e.botonPausa.disabled=false;
        e.botonPausa.textContent="⏸ Pausar";
    }
    mostrarPasoCapituloCuatro();
}
/* Pausa o reanuda el capítulo 4 manteniendo su sincronía. */
function alternarPausaEscenaCapituloCuatro(){
    const e=obtenerElementosCapituloCuatro();
    if(!e.botonPausa||(!estadoCapituloCuatro.activo&&!estadoCapituloCuatro.pausado))return;
    /* La pausa del capitulo 4 tambien debe congelar el aleteo y el ambiente del cierre. */
    if(estadoCapituloCuatro.activo){
        estadoCapituloCuatro.activo=false;
        estadoCapituloCuatro.pausado=true;
        if(e.escena)e.escena.classList.add("escena-pausada");
        pausarTemporizadoresCapituloCuatro();
        pausarMovimientoCapituloCuatro();
        pausarAudio(estadoCapituloCuatro.audioActual);
        pausarAudio(audioPasosCapituloTres);
        pausarAudio(audioAleteoCapituloCuatro);
        pausarAudio(audioFinCapituloTres);
        liberarInicioEscenas("escena4");
        e.botonPausa.textContent="▶ Reanudar";
        return;
    }
    /* Al reanudar, solo se reactivan los sonidos que siguen siendo pertinentes en pantalla. */
    estadoCapituloCuatro.activo=true;
    estadoCapituloCuatro.pausado=false;
    if(e.escena)e.escena.classList.remove("escena-pausada");
    reanudarTemporizadoresCapituloCuatro();
    reanudarMovimientoCapituloCuatro();
    bloquearInicioEscenas("escena4");
    if(estadoCapituloCuatro.audioActual)reproducirAudio(estadoCapituloCuatro.audioActual);
    if(estadoCapituloCuatro.movimientoActivo)reproducirPasosCapituloCuatro();
    if(e.ave&&e.ave.classList.contains("ave-visible")&&!e.ave.classList.contains("ave-saliendo"))reproducirAleteoCapituloCuatro();
    if(estadoCapituloCuatro.indice===6&&audioFinCapituloTres&&audioFinCapituloTres.paused&&audioFinCapituloTres.currentTime>0)reproducirAudio(audioFinCapituloTres);
    e.botonPausa.textContent="⏸ Pausar";
}
/* Activa la animación de celebración de Nadia en el capítulo 4. */
function iniciarSaltosCapituloCuatro(duracion){
    const e=obtenerElementosCapituloCuatro();
    if(!e.nadia)return;
    detenerMovimientoCapituloCuatro();
    e.nadia.classList.remove("nadia-hablando-cuatro");
    e.nadia.classList.add("nadia-celebrando-cuatro","nadia-saltando-cuatro");
    registrarTemporizadorCapituloCuatro("fin-saltos-cap4",duracion,function(){
        e.nadia.classList.remove("nadia-saltando-cuatro");
    });
}
/* Dirige la salida de Nadia y del ave al cierre del capítulo 4. */
function iniciarSalidaCapituloCuatro(duracion){
    const e=obtenerElementosCapituloCuatro();
    if(!e.visor||!e.nadia)return;
    e.nadia.classList.remove("nadia-saltando-cuatro","nadia-hablando-cuatro");
    const visorRect=e.visor.getBoundingClientRect(),nadiaRect=e.nadia.getBoundingClientRect(),salida=estadoCapituloCuatro.xActual+Math.max(360,visorRect.width-(nadiaRect.left-visorRect.left)+nadiaRect.width+180),duracionFinal=duracion==="uniforme"?obtenerDuracionUniformeCapituloCuatro(estadoCapituloCuatro.xActual,salida,3000):duracion;
    if(e.ave){
        e.ave.classList.remove("ave-hablando");
        e.ave.classList.add("ave-saliendo");
        registrarTemporizadorCapituloCuatro("detener-aleteo-cap4",Math.max(300,duracionFinal-120),function(){
            detenerAleteoCapituloCuatro();
        });
    }
    iniciarMovimientoCapituloCuatro(estadoCapituloCuatro.xActual,salida,duracionFinal,function(){
        if(e.nadia)e.nadia.classList.remove("nadia-celebrando-cuatro");
        if(e.ave)e.ave.classList.remove("ave-celebrando");
    });
}
/* Cierra el capítulo 4 y devuelve sus controles al estado inicial. */
function finalizarCapituloCuatro(){
    const e=obtenerElementosCapituloCuatro();
    limpiarTemporizadoresCapituloCuatro();
    cancelAnimationFrame(estadoCapituloCuatro.rafId);
    detenerAudiosCapituloCuatro();
    estadoCapituloCuatro.rafId=null;
    estadoCapituloCuatro.activo=false;
    estadoCapituloCuatro.pausado=false;
    estadoCapituloCuatro.movimientoActivo=false;
    if(e.escena)e.escena.classList.remove("escena-pausada");
    if(e.visor)e.visor.classList.remove("capitulo-cuatro-restaurado");
    if(e.nadia)e.nadia.classList.remove("nadia-caminando-cuatro","nadia-hablando-cuatro","nadia-saltando-cuatro","nadia-celebrando-cuatro");
    if(e.ave){
        e.ave.classList.remove("ave-visible","ave-hablando","ave-restaurada","ave-celebrando");
        e.ave.classList.add("ave-oculta");
    }
    if(e.botonInicio)e.botonInicio.disabled=false;
    if(e.botonPausa){
        e.botonPausa.disabled=true;
        e.botonPausa.textContent="⏸ Pausar";
    }
    liberarInicioEscenas("escena4");
}
const POSICION_INICIAL_NADIA_CINCO=-260;
const VELOCIDAD_MOVIMIENTO_CAPITULO_CINCO=0.03;
const secuenciaCapituloCincoLegacyUno=[
{
    tipo:"narrador",personaje:"Narrador",texto:"Con el corazón palpitando de alegría y el mapa convertido en un amuleto de pura luz esmeralda, Nadia corrió de regreso al claro central. Pero al llegar, se detuvo asombrada. El cambio había sido más rápido de lo que imaginaba: el aire ya no era pesado ni gris, sino que olía a tierra mojada y flores frescas. La luz del sol se filtraba entre las copas de los árboles, iluminando el camino con destellos dorados.",duracion:9200,movimiento:{
        desde:POSICION_INICIAL_NADIA_CINCO,hasta:560,duracion:8800
    },mostrarArbol:true
},
{
    tipo:"narrador",personaje:"Narrador",texto:"Allí, en el centro de todo, el Abuelo Roble ya no lucía cansado ni triste. Sus ramas, ahora fuertes y flexibles, estaban cubiertas por un espeso follaje verde que susurraba con el viento. Sus ojos de corteza brillaban con una vitalidad renovada.",duracion:8000,movimiento:{
        desde:560,hasta:640,duracion:3000
    },mostrarArbol:true
},
{
    tipo:"nadia",personaje:"Nadia",texto:"¡Abuelo Roble! ¡Mírate! Estás lleno de vida otra vez... ¡Las esencias han vuelto!",duracion:4200,mostrarArbol:true
},
{
    tipo:"arbol",personaje:"Abuelo Árbol",texto:"Lo siento en cada una de mis raíces, Nadia. Gracias a tu valentía, el olvido se ha marchado. Has traído la luz de la verdad, el color de la descripción y la magia de nuestras historias.",duracion:6200,mostrarArbol:true
},
{
    tipo:"narrador",personaje:"Narrador",texto:"Nadia se acercó y colocó el mapa brillante sobre el corazón del árbol. En ese instante, una última onda de energía recorrió todo el escenario, haciendo que las pocas sombras que quedaban desaparecieran por completo.",duracion:6600,mostrarArbol:true,mostrarMapa:true,movimiento:{
        desde:640,hasta:700,duracion:3200
    },destello:true,mapaEnManos:true,mapaVuela:true
},
{
    tipo:"nadia",personaje:"Nadia",texto:"Misión cumplida. El bosque ya no está solo; ahora tiene sus palabras para protegerse.",duracion:4300,mostrarArbol:true
},
{
    tipo:"arbol",personaje:"Abuelo Árbol",texto:"Has hecho más que salvarnos, pequeña exploradora. Has recordado al mundo que la naturaleza y las palabras son las raíces de nuestra existencia.",duracion:5600,mostrarArbol:true
},
{
    tipo:"narrador",personaje:"Narrador",texto:"A lo lejos, se escuchó el rugido cristalino de la cascada, el ave azul cruzó el cielo cantando con fuerza y el girasol del páramo se asomó entre las raíces del roble, ahora rodeado de miles de flores nuevas. El bosque era, finalmente, el paraíso que Nadia recordaba de su infancia.",duracion:7600,mostrarArbol:true,destello:true,mostrarGuardianes:true
},
{
    tipo:"narrador",personaje:"Narrador",texto:"Nadia se despidió con la mano, sabiendo que este bosque nunca más perdería su esencia. Y así, entre susurros de hojas y cantos de aves, nuestra historia llega a su fin, recordándonos que siempre que cuidemos nuestras palabras, la vida seguirá floreciendo.",duracion:8200,mostrarArbol:true,mostrarGuardianes:true,salto:{
        retraso:3600,duracion:2550
    },despedida:true
}];
const secuenciaCapituloCincoLegacyDos=[
{
    tipo:"narrador",personaje:"Narrador",texto:"Con el corazón palpitando de alegría y el mapa convertido en un amuleto de pura luz esmeralda, Nadia corrió de regreso al claro central. Pero al llegar, se detuvo asombrada. El cambio había sido más rápido de lo que imaginaba: el aire ya no era pesado ni gris, sino que olía a tierra mojada y flores frescas. La luz del sol se filtraba entre las copas de los árboles, iluminando el camino con destellos dorados.",duracion:12000,movimiento:{
        desde:POSICION_INICIAL_NADIA_CINCO,hasta:500,duracion:11400
    },mostrarArbol:true,pausa:550
},
{
    tipo:"narrador",personaje:"Narrador",texto:"Allí, en el centro de todo, el Abuelo Roble ya no lucía cansado ni triste. Sus ramas, ahora fuertes y flexibles, estaban cubiertas por un espeso follaje verde que susurraba con el viento. Sus ojos de corteza brillaban con una vitalidad renovada.",duracion:9800,movimiento:{
        desde:"actual",hasta:620,duracion:9200
    },mostrarArbol:true,pausa:600
},
{
    tipo:"nadia",personaje:"Nadia",texto:"¡Abuelo Roble! ¡Mírate! Estás lleno de vida otra vez... ¡Las esencias han vuelto!",duracion:4200,mostrarArbol:true
},
{
    tipo:"arbol",personaje:"Abuelo Árbol",texto:"Lo siento en cada una de mis raíces, Nadia. Gracias a tu valentía, el olvido se ha marchado. Has traído la luz de la verdad, el color de la descripción y la magia de nuestras historias.",duracion:6200,mostrarArbol:true
},
{
    tipo:"narrador",personaje:"Narrador",texto:"Nadia se acercó y colocó el mapa brillante sobre el corazón del árbol. En ese instante, una última onda de energía recorrió todo el escenario, haciendo que las pocas sombras que quedaban desaparecieran por completo.",duracion:7600,mostrarArbol:true,mostrarMapa:true,destello:true,mapaEnManos:true,mapaVuela:true,pausa:350
},
{
    tipo:"nadia",personaje:"Nadia",texto:"Misión cumplida. El bosque ya no está solo; ahora tiene sus palabras para protegerse.",duracion:4300,mostrarArbol:true
},
{
    tipo:"arbol",personaje:"Abuelo Árbol",texto:"Has hecho más que salvarnos, pequeña exploradora. Has recordado al mundo que la naturaleza y las palabras son las raíces de nuestra existencia.",duracion:5600,mostrarArbol:true
},
{
    tipo:"narrador",personaje:"Narrador",texto:"A lo lejos, se escuchó el rugido cristalino de la cascada, el ave azul cruzó el cielo cantando con fuerza y el girasol del páramo se asomó entre las raíces del roble, ahora rodeado de miles de flores nuevas. El bosque era, finalmente, el paraíso que Nadia recordaba de su infancia.",duracion:9000,mostrarArbol:true,destello:true,mostrarGuardianes:true,pausa:400
},
{
    tipo:"narrador",personaje:"Narrador",texto:"Nadia se despidió con la mano, sabiendo que este bosque nunca más perdería su esencia. Y así, entre susurros de hojas y cantos de aves, nuestra historia llega a su fin, recordándonos que siempre que cuidemos nuestras palabras, la vida seguirá floreciendo.",duracion:9800,mostrarArbol:true,mostrarGuardianes:true,salto:{
        retraso:2500,duracion:3100
    },despedida:true,dialogoAbajo:true,desvanecerTodo:true
}];
/* Contiene la versión definitiva del capítulo final, incluyendo cameos, mapa y despedida. */
const secuenciaCapituloCincoFinal=[
{
    tipo:"narrador",personaje:"Narrador",texto:"Con el corazón palpitando de alegría y el mapa convertido en un amuleto de pura luz esmeralda, Nadia corrió de regreso al claro central. Pero al llegar, se detuvo asombrada. El cambio había sido más rápido de lo que imaginaba: el aire ya no era pesado ni gris, sino que olía a tierra mojada y flores frescas. La luz del sol se filtraba entre las copas de los árboles, iluminando el camino con destellos dorados.",duracion:12000,movimiento:{
        desde:POSICION_INICIAL_NADIA_CINCO,hasta:190,duracion:5200
    },mostrarArbol:false,pausa:900
},
{
    tipo:"narrador",personaje:"Narrador",texto:"Allí, en el centro de todo, el Abuelo Roble ya no lucía cansado ni triste. Sus ramas, ahora fuertes y flexibles, estaban cubiertas por un espeso follaje verde que susurraba con el viento. Sus ojos de corteza brillaban con una vitalidad renovada.",duracion:9800,movimiento:{
        desde:"actual",hasta:455,duracion:7600
    },mostrarArbol:true,pausa:900
},
{
    tipo:"nadia",personaje:"Nadia",texto:"¡Abuelo Roble! ¡Mírate! Estás lleno de vida otra vez... ¡Las esencias han vuelto!",duracion:4200,mostrarArbol:true
},
{
    tipo:"arbol",personaje:"Abuelo Árbol",texto:"Lo siento en cada una de mis raíces, Nadia. Gracias a tu valentía, el olvido se ha marchado. Has traído la luz de la verdad, el color de la descripción y la magia de nuestras historias.",duracion:6200,mostrarArbol:true
},
{
    tipo:"narrador",personaje:"Narrador",texto:"Nadia se acercó y colocó el mapa brillante sobre el corazón del árbol. En ese instante, una última onda de energía recorrió todo el escenario, haciendo que las pocas sombras que quedaban desaparecieran por completo.",duracion:7600,mostrarArbol:true,mostrarMapa:true,destello:true,mapaEnManos:true,mapaVuela:true,pausa:550
},
{
    tipo:"nadia",personaje:"Nadia",texto:"Misión cumplida. El bosque ya no está solo; ahora tiene sus palabras para protegerse.",duracion:4300,mostrarArbol:true
},
{
    tipo:"arbol",personaje:"Abuelo Árbol",texto:"Has hecho más que salvarnos, pequeña exploradora. Has recordado al mundo que la naturaleza y las palabras son las raíces de nuestra existencia.",duracion:5600,mostrarArbol:true
},
{
    tipo:"narrador",personaje:"Narrador",texto:"A lo lejos, se escuchó el rugido cristalino de la cascada, el ave azul cruzó el cielo cantando con fuerza y el girasol del páramo se asomó entre las raíces del roble, ahora rodeado de miles de flores nuevas. El bosque era, finalmente, el paraíso que Nadia recordaba de su infancia.",duracion:9800,mostrarArbol:true,destello:true,mostrarGuardianes:true,salto:{
        retraso:6100,duracion:1900
    },pausa:500,dialogoAbajo:true
},
{
    tipo:"narrador",personaje:"Narrador",texto:"Nadia se despidió con la mano, sabiendo que este bosque nunca más perdería su esencia. Y así, entre susurros de hojas y cantos de aves, nuestra historia llega a su fin, recordándonos que siempre que cuidemos nuestras palabras, la vida seguirá floreciendo.",duracion:9800,mostrarArbol:true,mantenerGuardianes:true,despedida:true,dialogoAbajo:true,desvanecerTodo:true,salida:{
        retraso:2200,hasta:POSICION_INICIAL_NADIA_CINCO,duracion:3400
    }
}];
/* ===================================================== */
/* CAPITULO 5: FINAL DEL BOSQUE                         */
/* ===================================================== */
/* Mantiene el estado completo del capítulo final para controlar cameos, diálogos y cierre visual. */
const estadoCapituloCinco={
    activo:false,pausado:false,indice:0,rafId:null,movimientoActivo:false,movimientoInicio:0,movimientoDuracion:0,movimientoRestante:0,movimientoDesde:0,movimientoHasta:0,movimientoProgreso:0,movimientoBase:0,movimientoCallback:null,xActual:POSICION_INICIAL_NADIA_CINCO,temporizadores:[],audioActual:null,esperaAudioCleanup:null
};
/* Reúne los elementos del DOM que participan en el capítulo final. */
function obtenerElementosCapituloCinco(){
    return{
        escena:document.getElementById("escena5"),visor:document.getElementById("visor5"),nadia:document.getElementById("nadia-escena-cinco"),arbol:document.getElementById("arbol-escena-cinco"),mapa:document.getElementById("mapa-final"),cascada:document.getElementById("cascada-final"),ave:document.getElementById("ave-final"),girasol:document.getElementById("girasol-final"),dialogo:document.getElementById("dialogo-historia-cinco"),dialogoPersonaje:document.getElementById("dialogo-personaje-cinco"),dialogoTexto:document.getElementById("dialogo-texto-cinco"),botonInicio:document.getElementById("botonIniciarEscenaCinco"),botonPausa:document.getElementById("botonPausaEscenaCinco")
    };
}
/* Crea y precarga los audios que acompañan el capítulo 5. */
function prepararAudiosCapituloCinco(){
    if(!audioNarradorCapituloCincoUno){
        audioNarradorCapituloCincoUno=new Audio("audio/audio5-1.mp3");
        audioNarradorCapituloCincoUno.preload="auto";
    }
    if(!audioNarradorCapituloCincoDos){
        audioNarradorCapituloCincoDos=new Audio("audio/audio5-2.mp3");
        audioNarradorCapituloCincoDos.preload="auto";
    }
    if(!audioNarradorCapituloCincoTres){
        audioNarradorCapituloCincoTres=new Audio("audio/audio5-3.mp3");
        audioNarradorCapituloCincoTres.preload="auto";
    }
    if(!audioNarradorCapituloCincoCuatro){
        audioNarradorCapituloCincoCuatro=new Audio("audio/audio5-4.mp3");
        audioNarradorCapituloCincoCuatro.preload="auto";
    }
    if(!audioNarradorCapituloCincoCinco){
        audioNarradorCapituloCincoCinco=new Audio("audio/audio5-5.mp3");
        audioNarradorCapituloCincoCinco.preload="auto";
    }
    if(!audioNadiaCapituloCincoUno){
        audioNadiaCapituloCincoUno=new Audio("audio/nadia7.mp3");
        audioNadiaCapituloCincoUno.preload="auto";
    }
    if(!audioNadiaCapituloCincoDos){
        audioNadiaCapituloCincoDos=new Audio("audio/nadia8.mp3");
        audioNadiaCapituloCincoDos.preload="auto";
    }
    if(!audioArbolCapituloCincoUno){
        audioArbolCapituloCincoUno=new Audio("audio/arbol2-1.mp3");
        audioArbolCapituloCincoUno.preload="auto";
    }
    if(!audioArbolCapituloCincoDos){
        audioArbolCapituloCincoDos=new Audio("audio/arbol2-2.mp3");
        audioArbolCapituloCincoDos.preload="auto";
    }
    if(!audioAmbienteCapituloCinco){
        audioAmbienteCapituloCinco=new Audio("audio/bosquefinal.mp3");
        audioAmbienteCapituloCinco.preload="auto";
        audioAmbienteCapituloCinco.loop=true;
        audioAmbienteCapituloCinco.volume=.18;
    }
    if(!audioPasosCapituloTres){
        audioPasosCapituloTres=new Audio("audio/pisadas3.mp3");
        audioPasosCapituloTres.preload="auto";
        audioPasosCapituloTres.loop=true;
        audioPasosCapituloTres.volume=.2;
    }
    if(!audioAmbienteCascadaCapituloDos){
        audioAmbienteCascadaCapituloDos=new Audio("audio/cascada.mp3");
        audioAmbienteCascadaCapituloDos.preload="auto";
        audioAmbienteCascadaCapituloDos.volume=.22;
    }
    if(!audioAleteoCapituloCuatro){
        audioAleteoCapituloCuatro=new Audio("audio/aleteo.mp3");
        audioAleteoCapituloCuatro.preload="auto";
        audioAleteoCapituloCuatro.loop=true;
        audioAleteoCapituloCuatro.volume=.14;
    }
    [audioNarradorCapituloCincoUno,audioNarradorCapituloCincoDos,audioNarradorCapituloCincoTres,audioNarradorCapituloCincoCuatro,audioNarradorCapituloCincoCinco,audioNadiaCapituloCincoUno,audioNadiaCapituloCincoDos,audioArbolCapituloCincoUno,audioArbolCapituloCincoDos,audioAmbienteCapituloCinco,audioPasosCapituloTres,audioAmbienteCascadaCapituloDos,audioAleteoCapituloCuatro].forEach(function(audio){
        if(audio&&audio.readyState<1)audio.load();
    });
}
/* Devuelve el audio correspondiente al paso actual del capítulo 5. */
function obtenerAudioCapituloCinco(indice){
    if(indice===0)return audioNarradorCapituloCincoUno;
    if(indice===1)return audioNarradorCapituloCincoDos;
    if(indice===2)return audioNadiaCapituloCincoUno;
    if(indice===3)return audioArbolCapituloCincoUno;
    if(indice===4)return audioNarradorCapituloCincoTres;
    if(indice===5)return audioNadiaCapituloCincoDos;
    if(indice===6)return audioArbolCapituloCincoDos;
    if(indice===7)return audioNarradorCapituloCincoCuatro;
    if(indice===8)return audioNarradorCapituloCincoCinco;
    return null;
}
/* Calcula la duración efectiva del audio del capítulo 5. */
function obtenerDuracionAudioCapituloCinco(indice,duracionFallback){
    const audio=obtenerAudioCapituloCinco(indice);
    return audio&&Number.isFinite(audio.duration)&&audio.duration>0?Math.round(audio.duration*1000):duracionFallback;
}
/* Reproduce el audio principal del paso actual del capítulo 5. */
function reproducirAudioCapituloCinco(indice){
    const audio=obtenerAudioCapituloCinco(indice);
    if(!audio)return null;
    if(estadoCapituloCinco.audioActual&&estadoCapituloCinco.audioActual!==audio)detenerAudio(estadoCapituloCinco.audioActual);
    estadoCapituloCinco.audioActual=audio;
    detenerAudio(audio);
    reproducirAudio(audio);
    return audio;
}
/* Activa el ambiente sonoro de la escena final. */
function reproducirAmbienteCapituloCinco(){
    if(!audioAmbienteCapituloCinco)return;
    reproducirAudio(audioAmbienteCapituloCinco);
}
/* Reproduce el efecto de pasos del capítulo final. */
function reproducirPasosCapituloCinco(){
    if(!audioPasosCapituloTres)return;
    reproducirAudio(audioPasosCapituloTres);
}
/* Detiene el efecto de pasos del capítulo final. */
function detenerPasosCapituloCinco(){
    detenerAudio(audioPasosCapituloTres);
}
/* Activa el cameo sonoro de la cascada dentro del final. */
function reproducirEfectoCascadaCapituloCinco(){
    if(!audioAmbienteCascadaCapituloDos)return;
    detenerAudio(audioAmbienteCascadaCapituloDos);
    reproducirAudio(audioAmbienteCascadaCapituloDos);
    registrarTemporizadorCapituloCinco("detener-cascada-cap5-audio",3600,function(){
        detenerAudio(audioAmbienteCascadaCapituloDos);
    });
}
/* Activa el aleteo del ave durante su cameo final. */
function reproducirAleteoCapituloCinco(){
    if(!audioAleteoCapituloCuatro)return;
    reproducirAudio(audioAleteoCapituloCuatro);
}
/* Detiene el aleteo usado en el capítulo final. */
function detenerAleteoCapituloCinco(){
    detenerAudio(audioAleteoCapituloCuatro);
}
/* Detiene los audios del capítulo 5 y limpia su referencia activa. */
function detenerAudiosCapituloCinco(){
    [audioNarradorCapituloCincoUno,audioNarradorCapituloCincoDos,audioNarradorCapituloCincoTres,audioNarradorCapituloCincoCuatro,audioNarradorCapituloCincoCinco,audioNadiaCapituloCincoUno,audioNadiaCapituloCincoDos,audioArbolCapituloCincoUno,audioArbolCapituloCincoDos,audioAmbienteCapituloCinco,audioPasosCapituloTres,audioAmbienteCascadaCapituloDos,audioAleteoCapituloCuatro].forEach(function(audio){
        detenerAudio(audio);
    });
    estadoCapituloCinco.audioActual=null;
}
/* Pausa los audios del capítulo 5 sin devolverlos al inicio. */
function pausarAudiosCapituloCincoSinRebobinar(){
    [audioNarradorCapituloCincoUno,audioNarradorCapituloCincoDos,audioNarradorCapituloCincoTres,audioNarradorCapituloCincoCuatro,audioNarradorCapituloCincoCinco,audioNadiaCapituloCincoUno,audioNadiaCapituloCincoDos,audioArbolCapituloCincoUno,audioArbolCapituloCincoDos,audioAmbienteCapituloCinco,audioPasosCapituloTres,audioAmbienteCascadaCapituloDos,audioAleteoCapituloCuatro].forEach(function(audio){
        pausarAudio(audio);
    });
    estadoCapituloCinco.audioActual=null;
}
/* Prepara la versión visual de Nadia para el capítulo final. */
function prepararNadiaCapituloCincoVisual(){
    prepararNadiaCapituloDos();
    const e=obtenerElementosCapituloCinco();
    if(!e.nadia||e.nadia.dataset.nadiaPreparada==="true")return;
    const origen=document.querySelector("#nadia-escena .nadia-svg");
    if(!origen)return;
    const clon=origen.cloneNode(true);
    clon.classList.add("nadia-svg-capitulo-dos");
    e.nadia.insertBefore(clon,e.nadia.firstChild);
    e.nadia.dataset.nadiaPreparada="true";
    e.nadia.style.setProperty("--nadia-cinco-x",POSICION_INICIAL_NADIA_CINCO+"px");
}
/* Clona y monta los guardianes restaurados que aparecen en el final. */
function prepararGuardianesCapituloCincoVisual(){
    const e=obtenerElementosCapituloCinco();
    if(e.cascada&&e.cascada.dataset.preparada!=="true"){
        const cascadaOrigen=document.querySelector("#cascada-escena .cascada-svg");
        if(cascadaOrigen){
            const cascadaClon=cascadaOrigen.cloneNode(true);
            cascadaClon.classList.add("cascada-svg-final");
            e.cascada.innerHTML="";
            e.cascada.appendChild(cascadaClon);
            e.cascada.dataset.preparada="true";
        }
    }
    if(e.ave&&e.ave.dataset.preparada!=="true"){
        const aveOrigen=document.querySelector("#ave-escena .ave-svg");
        if(aveOrigen){
            const aveClon=aveOrigen.cloneNode(true);
            aveClon.classList.add("ave-svg-final");
            e.ave.innerHTML="";
            e.ave.appendChild(aveClon);
            e.ave.dataset.preparada="true";
        }
    }
    if(e.girasol&&e.girasol.dataset.preparada!=="true"){
        const girasolOrigen=document.querySelector("#girasol-restaurado-escena .girasol-svg-restaurado");
        if(girasolOrigen){
            const girasolClon=girasolOrigen.cloneNode(true);
            girasolClon.classList.add("girasol-svg-final");
            e.girasol.innerHTML="";
            e.girasol.appendChild(girasolClon);
            e.girasol.dataset.preparada="true";
        }
    }
}
/* Cancela los temporizadores pendientes del capítulo 5. */
function limpiarTemporizadoresCapituloCinco(){
    limpiarEsperaAudio(estadoCapituloCinco);
    estadoCapituloCinco.temporizadores.forEach(function(temporizador){
        clearTimeout(temporizador.id);
    });
    estadoCapituloCinco.temporizadores=[];
}
/* Espera al fin real del audio del capítulo final antes de seguir. */
function esperarFinAudioCapituloCinco(audio,retraso,accion,duracionFallback){
    esperarFinAudioReal(estadoCapituloCinco,registrarTemporizadorCapituloCinco,"espera-audio-cap5",audio,retraso,accion,duracionFallback);
}
/* Programa una acción diferida dentro del capítulo final. */
function registrarTemporizadorCapituloCinco(nombre,espera,accion){
    const temporizador={
        nombre:nombre,restante:espera,inicio:performance.now(),accion:accion,id:null
    };
    temporizador.id=setTimeout(function(){
        estadoCapituloCinco.temporizadores=estadoCapituloCinco.temporizadores.filter(function(item){
            return item!==temporizador;
        });
        accion();
    },espera);
    estadoCapituloCinco.temporizadores.push(temporizador);
}
/* Congela los temporizadores del capítulo final. */
function pausarTemporizadoresCapituloCinco(){
    estadoCapituloCinco.temporizadores.forEach(function(temporizador){
        clearTimeout(temporizador.id);
        temporizador.id=null;
        temporizador.restante=Math.max(0,temporizador.restante-(performance.now()-temporizador.inicio));
    });
}
/* Retoma los temporizadores pausados del capítulo final. */
function reanudarTemporizadoresCapituloCinco(){
    estadoCapituloCinco.temporizadores.forEach(function(temporizador){
        temporizador.inicio=performance.now();
        temporizador.id=setTimeout(function(){
            estadoCapituloCinco.temporizadores=estadoCapituloCinco.temporizadores.filter(function(item){
                return item!==temporizador;
            });
            temporizador.accion();
        },temporizador.restante);
    });
}
/* Oculta el cuadro de diálogo del capítulo final. */
function ocultarDialogoCapituloCinco(){
    const e=obtenerElementosCapituloCinco();
    if(!e.dialogo)return;
    e.dialogo.classList.remove("dialogo-visible","dialogo-narrador","dialogo-nadia","dialogo-arbol","dialogo-cap5-superior","dialogo-cap5-inferior");
    e.dialogo.classList.add("dialogo-oculto");
    e.dialogo.style.setProperty("--punta-x","34px");
}
/* Calcula la mejor posición del diálogo dentro del visor final. */
function posicionarDialogoCapituloCinco(tipo,forzarInferior){
    const e=obtenerElementosCapituloCinco();
    if(!e.dialogo||!e.visor)return;
    if(tipo==="narrador"&&!forzarInferior){
        e.dialogo.classList.remove("dialogo-cap5-inferior");
        e.dialogo.classList.add("dialogo-cap5-superior");
        e.dialogo.style.setProperty("--punta-x","34px");
        return;
    }
    const objetivo=tipo==="nadia"?e.nadia:tipo==="arbol"?e.arbol:null,visorRect=e.visor.getBoundingClientRect();
    e.dialogo.classList.remove("dialogo-cap5-superior");
    e.dialogo.classList.add("dialogo-cap5-inferior");
    if(!objetivo){
        e.dialogo.style.setProperty("--punta-x","34px");
        return;
    }
    const rect=objetivo.getBoundingClientRect(),centro=tipo==="nadia"?(rect.left-visorRect.left)+(rect.width*.42):(rect.left-visorRect.left)+(rect.width*.56),ancho=visorRect.width-36,punta=Math.min(ancho-28,Math.max(24,centro-18));
    e.dialogo.style.setProperty("--punta-x",punta+"px");
}
/* Muestra el diálogo activo del capítulo final. */
function mostrarDialogoCapituloCinco(tipo,personaje,texto,forzarInferior){
    const e=obtenerElementosCapituloCinco();
    if(!e.dialogo||!e.dialogoPersonaje||!e.dialogoTexto)return;
    e.dialogo.classList.remove("dialogo-oculto","dialogo-narrador","dialogo-nadia","dialogo-arbol","dialogo-cap5-superior","dialogo-cap5-inferior");
    e.dialogo.classList.add("dialogo-visible","dialogo-"+tipo);
    e.dialogoPersonaje.textContent=personaje;
    e.dialogoTexto.textContent=texto;
    posicionarDialogoCapituloCinco(tipo,!!forzarInferior);
}
/* Restablece el estado visual y lógico del capítulo final. */
function reiniciarCapituloCinco(){
    const e=obtenerElementosCapituloCinco();
    limpiarTemporizadoresCapituloCinco();
    cancelAnimationFrame(estadoCapituloCinco.rafId);
    detenerAudiosCapituloCinco();
    Object.assign(estadoCapituloCinco,{
        activo:false,pausado:false,indice:0,rafId:null,movimientoActivo:false,movimientoInicio:0,movimientoDuracion:0,movimientoRestante:0,movimientoDesde:0,movimientoHasta:0,movimientoProgreso:0,movimientoBase:0,movimientoCallback:null,xActual:POSICION_INICIAL_NADIA_CINCO,temporizadores:[],audioActual:null
    });
    ocultarDialogoCapituloCinco();
    if(e.escena)e.escena.classList.remove("escena-pausada");
    if(e.visor)e.visor.classList.remove("capitulo-cinco-destello");
    [e.nadia,e.arbol,e.mapa,e.cascada,e.ave,e.girasol,e.dialogo].forEach(function(elemento){
        if(elemento)elemento.classList.remove("capitulo-cinco-fade");
    });
    if(e.nadia){
        e.nadia.classList.remove("nadia-caminando-cinco","nadia-hablando-cinco","nadia-saltando-cinco","nadia-despidiendose-cinco");
        e.nadia.style.setProperty("--nadia-cinco-x",POSICION_INICIAL_NADIA_CINCO+"px");
    }
    if(e.arbol){
        e.arbol.classList.remove("arbol-final-visible","arbol-final-hablando","arbol-final-vivo");
        e.arbol.classList.add("arbol-final-oculto");
    }
    if(e.mapa){
        e.mapa.classList.remove("mapa-final-visible","mapa-en-manos","mapa-volando");
        e.mapa.classList.add("mapa-final-oculto");
    }
    ["cascada","ave","girasol"].forEach(function(nombre){
        if(e[nombre]){
            e[nombre].classList.remove("cameo-visible");
            e[nombre].classList.add("cameo-oculto");
        }
    });
}
/* Calcula una duración de movimiento uniforme para el final. */
function obtenerDuracionUniformeCapituloCinco(desde,hasta,minimo){
    return Math.max(minimo||2600,Math.round(Math.abs(hasta-desde)/VELOCIDAD_MOVIMIENTO_CAPITULO_CINCO));
}
/* Actualiza la posición de Nadia y reajusta el diálogo final. */
function actualizarPosicionNadiaCapituloCinco(x){
    const e=obtenerElementosCapituloCinco();
    estadoCapituloCinco.xActual=x;
    if(e.nadia)e.nadia.style.setProperty("--nadia-cinco-x",x+"px");
    if(e.dialogo&&e.dialogo.classList.contains("dialogo-visible")&&e.dialogo.classList.contains("dialogo-nadia"))posicionarDialogoCapituloCinco("nadia");
}
/* Ubica el mapa sobre las manos de Nadia dentro del visor final. */
function posicionarMapaCapituloCincoEnManos(){
    const e=obtenerElementosCapituloCinco();
    if(!e.mapa||!e.nadia||!e.visor)return;
    const visorRect=e.visor.getBoundingClientRect(),nadiaRect=e.nadia.getBoundingClientRect(),left=(nadiaRect.left-visorRect.left)+(nadiaRect.width*0.56),bottom=(visorRect.bottom-nadiaRect.top)-(nadiaRect.height*0.46);
    e.mapa.style.left=Math.round(left)+"px";
    e.mapa.style.bottom=Math.round(bottom)+"px";
}
/* Coloca el mapa en la posición del árbol cuando cambia de dueño. */
function posicionarMapaCapituloCincoEnArbol(){
    const e=obtenerElementosCapituloCinco();
    if(!e.mapa||!e.arbol||!e.visor)return;
    const visorRect=e.visor.getBoundingClientRect(),arbolRect=e.arbol.getBoundingClientRect(),left=(arbolRect.left-visorRect.left)+(arbolRect.width*0.28),bottom=(visorRect.bottom-arbolRect.top)-(arbolRect.height*0.54);
    e.mapa.style.left=Math.round(left)+"px";
    e.mapa.style.bottom=Math.round(bottom)+"px";
}
/* Convierte referencias simbólicas de origen en coordenadas reales. */
function resolverDesdeCapituloCinco(desde){
    return desde==="actual"?estadoCapituloCinco.xActual:desde;
}
/* Aplica un desvanecimiento conjunto a los elementos del cierre. */
function desvanecerElementosCapituloCinco(){
    const e=obtenerElementosCapituloCinco();
    [e.nadia,e.arbol,e.mapa,e.cascada,e.ave,e.girasol,e.dialogo].forEach(function(elemento){
        if(elemento)elemento.classList.add("capitulo-cinco-fade");
    });
}
/* Configura el desplazamiento de Nadia dentro del capítulo final. */
function iniciarMovimientoCapituloCinco(desde,hasta,duracion,callback){
    const e=obtenerElementosCapituloCinco(),duracionFinal=obtenerDuracionUniformeCapituloCinco(desde,hasta,duracion||2800);
    cancelAnimationFrame(estadoCapituloCinco.rafId);
    estadoCapituloCinco.movimientoActivo=true;
    estadoCapituloCinco.movimientoInicio=performance.now();
    estadoCapituloCinco.movimientoDuracion=duracionFinal;
    estadoCapituloCinco.movimientoRestante=duracionFinal;
    estadoCapituloCinco.movimientoDesde=desde;
    estadoCapituloCinco.movimientoHasta=hasta;
    estadoCapituloCinco.movimientoProgreso=0;
    estadoCapituloCinco.movimientoBase=0;
    estadoCapituloCinco.movimientoCallback=callback||null;
    if(e.nadia)e.nadia.classList.add("nadia-caminando-cinco");
    reproducirPasosCapituloCinco();
    actualizarPosicionNadiaCapituloCinco(desde);
    estadoCapituloCinco.rafId=requestAnimationFrame(animarMovimientoCapituloCinco);
}
/* Anima cuadro a cuadro el movimiento del capítulo final. */
function animarMovimientoCapituloCinco(){
    const e=obtenerElementosCapituloCinco();
    if(!estadoCapituloCinco.movimientoActivo||!estadoCapituloCinco.activo||estadoCapituloCinco.pausado)return;
    const avance=Math.min((performance.now()-estadoCapituloCinco.movimientoInicio)/estadoCapituloCinco.movimientoDuracion,1);
    estadoCapituloCinco.movimientoProgreso=estadoCapituloCinco.movimientoBase+(avance*(1-estadoCapituloCinco.movimientoBase));
    const x=estadoCapituloCinco.movimientoDesde+((estadoCapituloCinco.movimientoHasta-estadoCapituloCinco.movimientoDesde)*estadoCapituloCinco.movimientoProgreso);
    actualizarPosicionNadiaCapituloCinco(x);
    if(estadoCapituloCinco.movimientoProgreso<1){
        estadoCapituloCinco.rafId=requestAnimationFrame(animarMovimientoCapituloCinco);
        return;
    }
    estadoCapituloCinco.rafId=null;
    estadoCapituloCinco.movimientoActivo=false;
    detenerPasosCapituloCinco();
    if(e.nadia)e.nadia.classList.remove("nadia-caminando-cinco");
    const callback=estadoCapituloCinco.movimientoCallback;
    estadoCapituloCinco.movimientoCallback=null;
    if(typeof callback==="function")callback();
}
/* Congela el movimiento actual del capítulo final. */
function pausarMovimientoCapituloCinco(){
    if(!estadoCapituloCinco.movimientoActivo)return;
    cancelAnimationFrame(estadoCapituloCinco.rafId);
    estadoCapituloCinco.rafId=null;
    estadoCapituloCinco.movimientoRestante=estadoCapituloCinco.movimientoDuracion*(1-estadoCapituloCinco.movimientoProgreso);
    estadoCapituloCinco.movimientoBase=estadoCapituloCinco.movimientoProgreso;
}
/* Retoma el movimiento pausado del capítulo final. */
function reanudarMovimientoCapituloCinco(){
    if(!estadoCapituloCinco.movimientoActivo||estadoCapituloCinco.movimientoProgreso>=1)return;
    estadoCapituloCinco.movimientoDuracion=estadoCapituloCinco.movimientoRestante||estadoCapituloCinco.movimientoDuracion;
    estadoCapituloCinco.movimientoInicio=performance.now();
    estadoCapituloCinco.rafId=requestAnimationFrame(animarMovimientoCapituloCinco);
}
/* Detiene el movimiento activo del capítulo final. */
function detenerMovimientoCapituloCinco(){
    const e=obtenerElementosCapituloCinco();
    cancelAnimationFrame(estadoCapituloCinco.rafId);
    estadoCapituloCinco.rafId=null;
    estadoCapituloCinco.movimientoActivo=false;
    estadoCapituloCinco.movimientoCallback=null;
    detenerPasosCapituloCinco();
    if(e.nadia)e.nadia.classList.remove("nadia-caminando-cinco");
}
/* Activa la animación de saltos del capítulo final. */
function iniciarSaltosCapituloCinco(duracion){
    const e=obtenerElementosCapituloCinco();
    if(!e.nadia)return;
    detenerMovimientoCapituloCinco();
    e.nadia.classList.add("nadia-saltando-cinco");
    registrarTemporizadorCapituloCinco("fin-saltos-cap5",duracion,function(){
        e.nadia.classList.remove("nadia-saltando-cinco");
    });
}
/* Ejecuta el paso actual del capítulo final y coordina sus cameos. */
function mostrarPasoCapituloCinco(){
    const e=obtenerElementosCapituloCinco();
    /* Si el capitulo final ya no esta activo o se terminaron los pasos, se cierra toda la escena. */
    if(!estadoCapituloCinco.activo||estadoCapituloCinco.indice>=secuenciaCapituloCincoFinal.length){
        finalizarCapituloCinco();
        return;
    }
    limpiarTemporizadoresCapituloCinco();
    const paso=secuenciaCapituloCincoFinal[estadoCapituloCinco.indice];
    const esCierre=estadoCapituloCinco.indice===secuenciaCapituloCincoFinal.length-1;
    const audioPaso=obtenerAudioCapituloCinco(estadoCapituloCinco.indice);
    const duracionPaso=audioPaso?obtenerDuracionAudioCapituloCinco(estadoCapituloCinco.indice,paso.duracion):paso.duracion;
    const pausaPaso=(paso.pausa||0)+(paso.tipo==="narrador"?700:0);
    /* El dialogo y las clases de Nadia, arbol y mapa reflejan el momento narrativo actual. */
    mostrarDialogoCapituloCinco(paso.tipo,paso.personaje,paso.texto,!!paso.dialogoAbajo);
    if(e.nadia){
        e.nadia.classList.toggle("nadia-hablando-cinco",paso.tipo==="nadia");
        e.nadia.classList.toggle("nadia-despidiendose-cinco",!!paso.despedida);
    }
    if(e.arbol){
        const visible=!!paso.mostrarArbol||paso.tipo==="arbol";
        e.arbol.classList.toggle("arbol-final-visible",visible);
        e.arbol.classList.toggle("arbol-final-oculto",!visible);
        e.arbol.classList.toggle("arbol-final-hablando",paso.tipo==="arbol");
        e.arbol.classList.toggle("arbol-final-vivo",!!paso.mostrarArbol);
    }
    if(e.mapa){
        e.mapa.classList.toggle("mapa-final-visible",!!paso.mostrarMapa);
        e.mapa.classList.toggle("mapa-final-oculto",!paso.mostrarMapa);
        e.mapa.classList.toggle("mapa-en-manos",!!paso.mapaEnManos);
        e.mapa.classList.toggle("mapa-volando",false);
        if(paso.mapaEnManos)posicionarMapaCapituloCincoEnManos();
    }
    if(e.visor)e.visor.classList.toggle("capitulo-cinco-destello",!!paso.destello);
    /* Los guardianes aparecen por cameo en tiempos distintos para que el final se sienta escalonado. */
    if(e.cascada||e.ave||e.girasol){
        const mostrarGuardianes=!!paso.mostrarGuardianes;
        const mantenerGuardianes=!!paso.mantenerGuardianes;
        if(mostrarGuardianes){
            if(e.cascada){
                e.cascada.classList.remove("cameo-visible");
                e.cascada.classList.add("cameo-oculto");
                registrarTemporizadorCapituloCinco("cascada-cap5",1100,function(){
                    e.cascada.classList.add("cameo-visible");
                    e.cascada.classList.remove("cameo-oculto");
                    reproducirEfectoCascadaCapituloCinco();
                });
                registrarTemporizadorCapituloCinco("cascada-fin-cap5",Math.max(8800,duracionPaso-3000),function(){
                    e.cascada.classList.remove("cameo-visible");
                    e.cascada.classList.add("cameo-oculto");
                });
            }
            if(e.girasol){
                e.girasol.classList.remove("cameo-visible");
                e.girasol.classList.add("cameo-oculto");
                registrarTemporizadorCapituloCinco("girasol-cap5",4700,function(){
                    e.girasol.classList.add("cameo-visible");
                    e.girasol.classList.remove("cameo-oculto");
                });
                registrarTemporizadorCapituloCinco("girasol-fin-cap5",Math.max(10300,duracionPaso-1500),function(){
                    e.girasol.classList.remove("cameo-visible");
                    e.girasol.classList.add("cameo-oculto");
                });
            }
            if(e.ave){
                e.ave.classList.remove("cameo-visible");
                e.ave.classList.add("cameo-oculto");
                registrarTemporizadorCapituloCinco("ave-cap5",8600,function(){
                    e.ave.classList.add("cameo-visible");
                    e.ave.classList.remove("cameo-oculto");
                    reproducirAleteoCapituloCinco();
                });
            }
        }
        else if(!mantenerGuardianes){
            [e.cascada,e.ave,e.girasol].forEach(function(guardian){
                if(guardian){
                    guardian.classList.remove("cameo-visible");
                    guardian.classList.add("cameo-oculto");
                }
            });
            detenerAleteoCapituloCinco();
        }
    }
    if(audioPaso)reproducirAudioCapituloCinco(estadoCapituloCinco.indice);
    else estadoCapituloCinco.audioActual=null;
    if(paso.movimiento){
        iniciarMovimientoCapituloCinco(
        resolverDesdeCapituloCinco(paso.movimiento.desde),
        paso.movimiento.hasta,
        paso.movimiento.duracion);
    }
    else if(!paso.salida){
        detenerMovimientoCapituloCinco();
    }
    /* El mapa tiene su propia mini-secuencia para reforzar la entrega final al arbol. */
    if(paso.mapaVuela&&e.mapa){
        registrarTemporizadorCapituloCinco("mapa-vuela",1400,function(){
            posicionarMapaCapituloCincoEnArbol();
            e.mapa.classList.add("mapa-volando");
            e.mapa.classList.remove("mapa-en-manos");
        });
        registrarTemporizadorCapituloCinco("mapa-espera",2700,function(){
            posicionarMapaCapituloCincoEnArbol();
        });
        registrarTemporizadorCapituloCinco("mapa-oculta",3850,function(){
            e.mapa.classList.remove("mapa-final-visible","mapa-en-manos","mapa-volando");
            e.mapa.classList.add("mapa-final-oculto");
            registrarTemporizadorCapituloCinco("sacudida-cap5",1150,function(){
                if(!e.visor)return;
                e.visor.classList.remove("capitulo-cinco-sacudida");
                void e.visor.offsetWidth;
                e.visor.classList.add("capitulo-cinco-sacudida");
                registrarTemporizadorCapituloCinco("fin-sacudida-cap5",320,function(){
                    e.visor.classList.remove("capitulo-cinco-sacudida");
                });
            });
        });
    }
    /* El avance vuelve a depender de la voz cuando existe audio, o de temporizadores cuando no. */
    if(estadoCapituloCinco.indice<secuenciaCapituloCincoFinal.length-1){
        const avanzar=function(){
            estadoCapituloCinco.indice+=1;
            mostrarPasoCapituloCinco();
        };
        registrarTemporizadorCapituloCinco("siguiente-paso",duracionPaso+pausaPaso+250,avanzar);
    }
    if(paso.salto){
        registrarTemporizadorCapituloCinco("saltos-cap5",paso.salto.retraso,function(){
            iniciarSaltosCapituloCinco(paso.salto.duracion);
        });
    }
    if(paso.salida){
        registrarTemporizadorCapituloCinco("salida-cap5",paso.salida.retraso,function(){
            e.nadia.classList.add("nadia-despidiendose-cinco");
            iniciarMovimientoCapituloCinco(
            estadoCapituloCinco.xActual,
            paso.salida.hasta,
            paso.salida.duracion,
            function(){
                if(e.nadia)e.nadia.classList.remove("nadia-despidiendose-cinco");
            });
        });
    }
    const cierreBase=Math.max(
    duracionPaso+pausaPaso,
    paso.salto?paso.salto.retraso+paso.salto.duracion:0,
    paso.salida?paso.salida.retraso+(paso.salida.duracion||3400):0);
    if(!esCierre&&paso.desvanecerTodo){
        registrarTemporizadorCapituloCinco("desvanece-cap5",cierreBase+250,function(){
            desvanecerElementosCapituloCinco();
        });
    }
    /* El cierre final espera a que concluya la voz antes de programar el desvanecimiento global. */
    if(esCierre){
        const esperaRestanteDespuesDelAudio=Math.max(0,cierreBase-(duracionPaso+pausaPaso));
        const programarCierreFinal=function(){
            if(paso.desvanecerTodo){
                registrarTemporizadorCapituloCinco("desvanece-cap5",esperaRestanteDespuesDelAudio+250,function(){
                    desvanecerElementosCapituloCinco();
                });
            }
            registrarTemporizadorCapituloCinco("fin-escena",esperaRestanteDespuesDelAudio+1800,function(){
                marcarCapituloHistoriaComoCompletado("escena5");
                finalizarCapituloCinco();
            });
        };
        registrarTemporizadorCapituloCinco("programa-cierre-cap5",duracionPaso+pausaPaso+250,programarCierreFinal);
    }
}
/* Inicia el capítulo final y bloquea las demás escenas mientras corre. */
function iniciarEscenaCapituloCinco(){
    const e=obtenerElementosCapituloCinco();
    cerrarEscenasPausadas("escena5");
    if(!e.escena||estadoCapituloCinco.activo||estadoCapituloCinco.pausado||!puedeIniciarEscena("escena5"))return;
    prepararAudiosCapituloCinco();
    prepararNadiaCapituloCincoVisual();
    prepararGuardianesCapituloCincoVisual();
    reiniciarCapituloCinco();
    prepararNadiaCapituloCincoVisual();
    prepararGuardianesCapituloCincoVisual();
    bloquearInicioEscenas("escena5");
    estadoCapituloCinco.activo=true;
    if(e.botonInicio)e.botonInicio.disabled=true;
    if(e.botonPausa){
        e.botonPausa.disabled=false;
        e.botonPausa.textContent="⏸ Pausar";
    }
    mostrarPasoCapituloCinco();
    registrarTemporizadorCapituloCinco("ambiente-cap5-inicio",180,function(){
        if(estadoCapituloCinco.activo&&!estadoCapituloCinco.pausado)reproducirAmbienteCapituloCinco();
    });
}
/* Pausa o reanuda el capítulo final manteniendo la sincronía interna. */
function alternarPausaEscenaCapituloCinco(){
    const e=obtenerElementosCapituloCinco();
    if(!e.botonPausa||(!estadoCapituloCinco.activo&&!estadoCapituloCinco.pausado))return;
    /* En la pausa final se congelan tambien los cameos y ambientes heredados de otros capitulos. */
    if(estadoCapituloCinco.activo){
        estadoCapituloCinco.activo=false;
        estadoCapituloCinco.pausado=true;
        if(e.escena)e.escena.classList.add("escena-pausada");
        pausarTemporizadoresCapituloCinco();
        pausarMovimientoCapituloCinco();
        pausarAudio(estadoCapituloCinco.audioActual);
        pausarAudio(audioAmbienteCapituloCinco);
        pausarAudio(audioPasosCapituloTres);
        pausarAudio(audioAmbienteCascadaCapituloDos);
        pausarAudio(audioAleteoCapituloCuatro);
        liberarInicioEscenas("escena5");
        e.botonPausa.textContent="▶ Reanudar";
        return;
    }
    /* Al reanudar, cada sonido vuelve solo si su elemento sigue visible o en uso. */
    estadoCapituloCinco.activo=true;
    estadoCapituloCinco.pausado=false;
    if(e.escena)e.escena.classList.remove("escena-pausada");
    reanudarTemporizadoresCapituloCinco();
    reanudarMovimientoCapituloCinco();
    bloquearInicioEscenas("escena5");
    if(estadoCapituloCinco.audioActual)reproducirAudio(estadoCapituloCinco.audioActual);
    if(audioAmbienteCapituloCinco&&audioAmbienteCapituloCinco.paused)reproducirAudio(audioAmbienteCapituloCinco);
    if(estadoCapituloCinco.movimientoActivo)reproducirPasosCapituloCinco();
    if(audioAmbienteCascadaCapituloDos&&audioAmbienteCascadaCapituloDos.paused&&audioAmbienteCascadaCapituloDos.currentTime>0)reproducirAudio(audioAmbienteCascadaCapituloDos);
    if(e.ave&&e.ave.classList.contains("cameo-visible")&&audioAleteoCapituloCuatro&&audioAleteoCapituloCuatro.paused)reproducirAleteoCapituloCinco();
    e.botonPausa.textContent="⏸ Pausar";
}
/* Cierra el capítulo final, limpia sus elementos y libera el bloqueo global. */
function finalizarCapituloCinco(){
    const e=obtenerElementosCapituloCinco();
    limpiarTemporizadoresCapituloCinco();
    cancelAnimationFrame(estadoCapituloCinco.rafId);
    pausarAudiosCapituloCincoSinRebobinar();
    estadoCapituloCinco.rafId=null;
    estadoCapituloCinco.activo=false;
    estadoCapituloCinco.pausado=false;
    estadoCapituloCinco.movimientoActivo=false;
    if(e.escena)e.escena.classList.remove("escena-pausada");
    if(e.visor)e.visor.classList.remove("capitulo-cinco-destello");
    if(e.nadia)e.nadia.classList.remove("nadia-caminando-cinco","nadia-hablando-cinco","nadia-saltando-cinco","nadia-despidiendose-cinco");
    if(e.arbol){
        e.arbol.classList.remove("arbol-final-visible","arbol-final-hablando","arbol-final-vivo");
        e.arbol.classList.add("arbol-final-oculto");
    }
    if(e.mapa){
        e.mapa.classList.remove("mapa-final-visible","mapa-en-manos","mapa-volando");
        e.mapa.classList.add("mapa-final-oculto");
    }
    [e.cascada,e.ave,e.girasol,e.dialogo,e.nadia,e.arbol,e.mapa].forEach(function(elemento){
        if(elemento)elemento.classList.remove("capitulo-cinco-fade");
    });
    ["cascada","ave","girasol"].forEach(function(nombre){
        if(e[nombre]){
            e[nombre].classList.remove("cameo-visible");
            e[nombre].classList.add("cameo-oculto");
        }
    });
    ocultarDialogoCapituloCinco();
    if(e.botonInicio)e.botonInicio.disabled=false;
    if(e.botonPausa){
        e.botonPausa.disabled=true;
        e.botonPausa.textContent="⏸ Pausar";
    }
    liberarInicioEscenas("escena5");
}
/* ===================================================== */
/* INICIALIZACION GENERAL DEL SITIO                     */
/* ===================================================== */
/* Completa la preparación de los capítulos avanzados y sus recursos visuales al cargar la página. */
document.addEventListener("DOMContentLoaded",function(){
    prepararAudiosCapituloTres();
    prepararAudiosCapituloCinco();
    prepararNadiaCapituloTresVisual();
    prepararNadiaCapituloCuatroVisual();
    prepararNadiaCapituloCincoVisual();
    prepararGuardianesCapituloCincoVisual();
});
