/**
 * ============================================================================
 * SISTEMA DE CONSENTIMIENTO DE COOKIES (RGPD/GDPR)
 * ============================================================================
 * 
 * DESCRIPCIÓN:
 * Sistema completo para solicitar consentimiento del usuario antes de
 * almacenar cookies, cumpliendo con el Reglamento General de Protección
 * de Datos (RGPD/GDPR).
 * 
 * FUNCIONALIDADES:
 * - Banner de consentimiento al cargar la página
 * - Opción de aceptar todas las cookies
 * - Opción de rechazar cookies (solo esenciales)
 * - Almacena la decisión del usuario
 * - NO guarda datos hasta que el usuario acepte
 * - Opción de revocar consentimiento desde configuración
 * 
 * @author Nicole
 * @version 1.0
 */

// ============================================================================
// CONSTANTES PARA CONSENTIMIENTO
// ============================================================================

const COOKIE_CONSENTIMIENTO = 'sostenibilidad_consentimiento_cookies';
const VALOR_ACEPTADO = 'aceptado';
const VALOR_RECHAZADO = 'rechazado';

// ============================================================================
// FUNCIONES DE CONSENTIMIENTO
// ============================================================================

/**
 * Verifica si el usuario ya dio su consentimiento
 * @returns {string|null} - 'aceptado', 'rechazado' o null si no ha decidido
 */
function obtenerConsentimiento() {
    return leerCookie(COOKIE_CONSENTIMIENTO);
}

/**
 * Guarda el consentimiento del usuario
 * Esta cookie SÍ se puede crear sin consentimiento previo porque es
 * una "cookie esencial" para recordar la decisión del usuario
 * 
 * @param {string} decision - 'aceptado' o 'rechazado'
 */
function guardarConsentimiento(decision) {
    // Esta cookie dura 365 días (1 año)
    const fecha = new Date();
    fecha.setTime(fecha.getTime() + (365 * 24 * 60 * 60 * 1000));
    const expira = "expires=" + fecha.toUTCString();
    
    document.cookie = COOKIE_CONSENTIMIENTO + "=" + decision + ";" + expira + ";path=/";
    console.log(`Consentimiento guardado: ${decision}`);
}

/**
 * Muestra el banner de consentimiento de cookies
 */
function mostrarBannerConsentimiento() {
    // Crear el banner
    const banner = document.createElement('div');
    banner.id = 'cookie-consent-banner';
    banner.className = 'cookie-consent-banner';
    banner.innerHTML = `
        <div class="cookie-consent-contenido">
            <div class="cookie-consent-texto">
                <h4>🍪 Este sitio utiliza cookies</h4>
                <p>
                    Utilizamos cookies para mejorar tu experiencia y recordar tus preferencias 
                    en el formulario de sostenibilidad. Puedes aceptar todas las cookies o 
                    rechazarlas. 
                    <a href="#" id="cookie-info-link" class="cookie-info-link">Más información</a>
                </p>
            </div>
            <div class="cookie-consent-botones">
                <button class="cookie-btn cookie-btn-rechazar" id="rechazar-cookies">
                    Rechazar
                </button>
                <button class="cookie-btn cookie-btn-aceptar" id="aceptar-cookies">
                    Aceptar todas
                </button>
            </div>
        </div>
    `;
    
    // Agregar al body
    document.body.appendChild(banner);
    
    // Event listeners para los botones
    document.getElementById('aceptar-cookies').addEventListener('click', aceptarCookies);
    document.getElementById('rechazar-cookies').addEventListener('click', rechazarCookies);
    document.getElementById('cookie-info-link').addEventListener('click', mostrarInfoCookies);
    
    // Animar entrada
    setTimeout(() => {
        banner.classList.add('visible');
    }, 100);
}

/**
 * Oculta y elimina el banner de consentimiento
 */
function ocultarBannerConsentimiento() {
    const banner = document.getElementById('cookie-consent-banner');
    if (banner) {
        banner.classList.remove('visible');
        setTimeout(() => {
            banner.remove();
        }, 300);
    }
}

/**
 * Maneja la aceptación de cookies
 */
function aceptarCookies() {
    // Guardar consentimiento
    guardarConsentimiento(VALOR_ACEPTADO);
    
    // Ocultar banner
    ocultarBannerConsentimiento();
    
    // Mostrar mensaje de confirmación
    mostrarMensajeConsentimiento('Has aceptado el uso de cookies. Tus datos se guardarán automáticamente.', 'exito');
    
    // Habilitar el guardado de datos
    habilitarGuardadoDatos();
    
    // Si hay datos en el formulario, guardarlos ahora
    guardarDatosFormulario();
}

/**
 * Maneja el rechazo de cookies
 */
function rechazarCookies() {
    // Guardar consentimiento (rechazado)
    guardarConsentimiento(VALOR_RECHAZADO);
    
    // Ocultar banner
    ocultarBannerConsentimiento();
    
    // Mostrar mensaje de confirmación
    mostrarMensajeConsentimiento('Has rechazado las cookies. Tus datos no se guardarán entre sesiones.', 'info');
    
    // Deshabilitar el guardado de datos
    deshabilitarGuardadoDatos();
    
    // Limpiar cualquier dato que pudiera estar almacenado
    limpiarTodosLosDatos();
}

/**
 * Muestra información sobre las cookies utilizadas
 */
function mostrarInfoCookies(event) {
    event.preventDefault();
    
    const mensaje = `
📊 INFORMACIÓN SOBRE COOKIES

Este sitio utiliza los siguientes tipos de almacenamiento:

🍪 COOKIES (7 días):
   • Nombre y edad del usuario
   • Para personalizar tu experiencia

💾 LOCAL STORAGE (indefinido):
   • Tipo de vivienda
   • Tipo de dieta
   • Porcentaje de consumo local
   • Compras sostenibles
   • Para recordar tus preferencias

⏱️ SESSION STORAGE (solo sesión):
   • Consumo eléctrico mensual
   • Kilómetros recorridos semanalmente
   • Consumo de agua mensual
   • Se borran al cerrar la pestaña

🔒 FINALIDAD:
Facilitar el uso del formulario de evaluación de sostenibilidad, evitando que tengas que introducir tus datos cada vez que visites la página.

✅ PUEDES:
   • Aceptar todas las cookies
   • Rechazar las cookies (no guardaremos tus datos)
   • Revocar tu consentimiento en cualquier momento desde el menú de configuración (⚙️)

📖 NORMATIVA:
Este sitio cumple con el Reglamento General de Protección de Datos (RGPD/GDPR).
    `;
    
    alert(mensaje);
}

/**
 * Muestra un mensaje de confirmación tras aceptar/rechazar
 */
function mostrarMensajeConsentimiento(mensaje, tipo) {
    const mensajeDiv = document.createElement('div');
    mensajeDiv.className = `mensaje-consentimiento mensaje-${tipo}`;
    mensajeDiv.innerHTML = `
        <div class="mensaje-consentimiento-contenido">
            <span class="mensaje-consentimiento-icono">${tipo === 'exito' ? '✓' : 'ℹ️'}</span>
            <span>${mensaje}</span>
            <button class="mensaje-consentimiento-cerrar" onclick="this.parentElement.parentElement.remove()">✕</button>
        </div>
    `;
    
    document.body.appendChild(mensajeDiv);
    
    // Auto-cerrar después de 5 segundos
    setTimeout(() => {
        if (mensajeDiv.parentElement) {
            mensajeDiv.style.animation = 'desaparecer 0.3s ease';
            setTimeout(() => {
                mensajeDiv.remove();
            }, 300);
        }
    }, 5000);
}

/**
 * Habilita el guardado automático de datos
 */
function habilitarGuardadoDatos() {
    window.cookiesHabilitadas = true;
    console.log('Guardado de datos habilitado');
}

/**
 * Deshabilita el guardado automático de datos
 */
function deshabilitarGuardadoDatos() {
    window.cookiesHabilitadas = false;
    console.log('Guardado de datos deshabilitado');
}

/**
 * Verifica si el usuario ha dado consentimiento para guardar datos
 * @returns {boolean} - True si puede guardar datos, false si no
 */
function puedeGuardarDatos() {
    return window.cookiesHabilitadas === true;
}

/**
 * Revoca el consentimiento de cookies
 * Se llama desde el menú de configuración
 */
function revocarConsentimiento() {
    const confirmacion = confirm(
        '¿Estás seguro de que deseas revocar tu consentimiento para el uso de cookies?\n\n' +
        'Esto eliminará todos tus datos guardados y tendrás que dar tu consentimiento nuevamente.'
    );
    
    if (!confirmacion) {
        return;
    }
    
    // Eliminar la cookie de consentimiento
    eliminarCookie(COOKIE_CONSENTIMIENTO);
    
    // Limpiar todos los datos
    limpiarTodosLosDatos();
    
    // Deshabilitar guardado
    deshabilitarGuardadoDatos();
    
    // Mostrar mensaje
    mostrarMensajeExito('Consentimiento revocado. Todos los datos han sido eliminados.');
    
    // Mostrar el banner nuevamente
    setTimeout(() => {
        mostrarBannerConsentimiento();
    }, 1000);
}

// ============================================================================
// MODIFICACIÓN DE FUNCIONES EXISTENTES
// ============================================================================

/**
 * MODIFICAR la función guardarDatosFormulario original
 * para verificar consentimiento antes de guardar
 */
const guardarDatosFormularioOriginal = guardarDatosFormulario;

function guardarDatosFormulario() {
    // Verificar si tiene consentimiento
    if (!puedeGuardarDatos()) {
        console.log('No se guardan datos: usuario no ha dado consentimiento');
        return;
    }
    
    // Si tiene consentimiento, ejecutar guardado normal
    guardarDatosFormularioOriginal();
}

/**
 * MODIFICAR la función verificarCookiesExistentes
 * para no mostrar mensaje si no hay consentimiento
 */
const verificarCookiesExistentesOriginal = verificarCookiesExistentes;

function verificarCookiesExistentes() {
    // Solo verificar si hay consentimiento
    if (puedeGuardarDatos()) {
        verificarCookiesExistentesOriginal();
    }
}

// ============================================================================
// INICIALIZACIÓN DEL SISTEMA DE CONSENTIMIENTO
// ============================================================================

/**
 * Inicializa el sistema de consentimiento al cargar la página
 */
function inicializarSistemaConsentimiento() {
    console.log('Inicializando sistema de consentimiento...');
    
    // Verificar si ya existe un consentimiento previo
    const consentimiento = obtenerConsentimiento();
    
    if (consentimiento === VALOR_ACEPTADO) {
        // Usuario aceptó previamente
        console.log('Consentimiento previo: ACEPTADO');
        habilitarGuardadoDatos();
        // No mostrar banner
    } else if (consentimiento === VALOR_RECHAZADO) {
        // Usuario rechazó previamente
        console.log('Consentimiento previo: RECHAZADO');
        deshabilitarGuardadoDatos();
        // No mostrar banner
    } else {
        // No hay decisión previa
        console.log('Sin consentimiento previo: Mostrando banner');
        deshabilitarGuardadoDatos(); // Por defecto deshabilitado
        mostrarBannerConsentimiento();
    }
}

// Ejecutar al cargar el DOM (antes que el sistema de gestión de datos)
document.addEventListener('DOMContentLoaded', function() {
    inicializarSistemaConsentimiento();
});

// ============================================================================
// INTEGRACIÓN CON MENÚ DE CONFIGURACIÓN
// ============================================================================

/**
 * Agrega opción de gestionar consentimiento en el menú de configuración
 * Esta función se debe llamar después de que el menú esté creado
 */
function agregarOpcionConsentimientoMenu() {
    // Buscar el contenedor de opciones del menú
    const menuOpciones = document.querySelector('.menu-configuracion-opciones');
    
    if (!menuOpciones) {
        console.warn('No se encontró el menú de configuración');
        return;
    }
    
    // Crear botón para gestionar consentimiento
    const botonConsentimiento = document.createElement('button');
    botonConsentimiento.className = 'menu-opcion menu-opcion-consentimiento';
    botonConsentimiento.innerHTML = `
        <span class="menu-opcion-icono">🍪</span>
        <div class="menu-opcion-texto">
            <strong>Gestionar cookies</strong>
            <small>Cambiar o revocar tu consentimiento</small>
        </div>
    `;
    botonConsentimiento.addEventListener('click', mostrarGestionConsentimiento);
    
    // Insertar como primera opción
    menuOpciones.insertBefore(botonConsentimiento, menuOpciones.firstChild);
}

/**
 * Muestra opciones de gestión de consentimiento
 */
function mostrarGestionConsentimiento() {
    const consentimiento = obtenerConsentimiento();
    let estadoActual = 'No has dado tu consentimiento';
    
    if (consentimiento === VALOR_ACEPTADO) {
        estadoActual = '✅ Has ACEPTADO el uso de cookies';
    } else if (consentimiento === VALOR_RECHAZADO) {
        estadoActual = '❌ Has RECHAZADO el uso de cookies';
    }
    
    const mensaje = `
🍪 GESTIÓN DE CONSENTIMIENTO

Estado actual: ${estadoActual}

¿Qué deseas hacer?

• REVOCAR: Elimina tu consentimiento y todos los datos
• CAMBIAR: Cambia de aceptar a rechazar o viceversa
• CANCELAR: No hacer cambios
    `;
    
    const accion = prompt(
        mensaje + '\n\nEscribe:\n' +
        '1 - Revocar consentimiento\n' +
        '2 - Cambiar decisión\n' +
        '0 - Cancelar'
    );
    
    switch(accion) {
        case '1':
            revocarConsentimiento();
            break;
        case '2':
            cambiarConsentimiento();
            break;
        case '0':
        case null:
            // Cancelar
            break;
        default:
            alert('Opción no válida');
    }
}

/**
 * Cambia la decisión de consentimiento
 */
function cambiarConsentimiento() {
    const consentimientoActual = obtenerConsentimiento();
    
    if (consentimientoActual === VALOR_ACEPTADO) {
        // Cambiar a rechazado
        rechazarCookies();
    } else {
        // Cambiar a aceptado
        aceptarCookies();
    }
}

// Agregar opción al menú cuando esté listo
setTimeout(() => {
    agregarOpcionConsentimientoMenu();
}, 1000);