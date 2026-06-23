/**
 * ============================================================================
 * GESTIÓN DE DATOS DEL USUARIO CON COOKIES Y WEB STORAGE
 * ============================================================================
 * 
 * DESCRIPCIÓN:
 * Este archivo maneja el almacenamiento de datos del formulario usando:
 * - Cookies: Para nombre y edad (persistencia de 7 días)
 * - localStorage: Para datos estables del usuario
 * - sessionStorage: Para datos temporales de la sesión
 * 
 * ESTRUCTURA:
 * 1. Funciones para manejo de cookies
 * 2. Funciones para localStorage
 * 3. Funciones para sessionStorage
 * 4. Sistema de recuperación de datos al cargar
 * 5. Sistema de guardado automático
 * 6. Menú de configuración para limpiar datos
 * 
 * @author Nicole
 * @version 1.0
 */

// ============================================================================
// CONFIGURACIÓN Y CONSTANTES
// ============================================================================

/**
 * Constantes para nombres de almacenamiento
 * Esto evita errores de tipeo y facilita el mantenimiento
 */
const COOKIE_NOMBRE = 'sostenibilidad_nombre';
const COOKIE_EDAD = 'sostenibilidad_edad';
const COOKIE_DURACION_DIAS = 7; // Duración de las cookies en días

// Claves para localStorage (datos estables)
const LOCAL_STORAGE_KEYS = {
    vivienda: 'sostenibilidad_vivienda',
    dieta: 'sostenibilidad_dieta',
    consumo_local: 'sostenibilidad_consumo_local',
    compras_sostenibles: 'sostenibilidad_compras_sostenibles'
};

// Claves para sessionStorage (datos temporales)
const SESSION_STORAGE_KEYS = {
    consumo_electrico: 'sostenibilidad_consumo_electrico',
    kilometraje: 'sostenibilidad_kilometraje',
    consumo_agua: 'sostenibilidad_consumo_agua'
};

// ============================================================================
// FUNCIONES PARA MANEJO DE COOKIES
// ============================================================================

/**
 * Crea o actualiza una cookie
 * 
 * @param {string} nombre - Nombre de la cookie
 * @param {string} valor - Valor a almacenar
 * @param {number} dias - Días hasta que expire la cookie
 * 
 * EXPLICACIÓN:
 * Una cookie es un pequeño archivo de texto que el navegador guarda
 * Se envía al servidor en cada petición
 * Formato: nombre=valor; expires=fecha; path=/
 */
function crearCookie(nombre, valor, dias) {
    // Calcular fecha de expiración
    const fecha = new Date();
    fecha.setTime(fecha.getTime() + (dias * 24 * 60 * 60 * 1000));
    
    // Convertir fecha a formato GMT
    const expira = "expires=" + fecha.toUTCString();
    
    // Crear cookie con formato: nombre=valor; expires=fecha; path=/
    // path=/ hace que la cookie esté disponible en todo el sitio
    document.cookie = nombre + "=" + encodeURIComponent(valor) + ";" + expira + ";path=/";
    
    console.log(`Cookie creada: ${nombre} = ${valor} (expira en ${dias} días)`);
}

/**
 * Lee el valor de una cookie
 * 
 * @param {string} nombre - Nombre de la cookie a leer
 * @returns {string|null} - Valor de la cookie o null si no existe
 * 
 * EXPLICACIÓN:
 * document.cookie devuelve todas las cookies como un string:
 * "cookie1=valor1; cookie2=valor2; cookie3=valor3"
 * Debemos buscar y extraer la que necesitamos
 */
function leerCookie(nombre) {
    // Añadir "=" para buscar exactamente el nombre
    const nombreBuscado = nombre + "=";
    
    // Separar todas las cookies en un array
    // document.cookie = "nombre=Nicole; edad=22"
    // decodedCookie = "nombre=Nicole; edad=22"
    const cookiesArray = decodeURIComponent(document.cookie).split(';');
    
    // Buscar la cookie que coincida con el nombre
    for (let i = 0; i < cookiesArray.length; i++) {
        let cookie = cookiesArray[i].trim(); // Eliminar espacios
        
        // Si la cookie empieza con el nombre buscado
        if (cookie.indexOf(nombreBuscado) === 0) {
            // Extraer solo el valor (después del "=")
            return cookie.substring(nombreBuscado.length);
        }
    }
    
    // Si no se encontró la cookie, devolver null
    return null;
}

/**
 * Elimina una cookie
 * 
 * @param {string} nombre - Nombre de la cookie a eliminar
 * 
 * EXPLICACIÓN:
 * Para eliminar una cookie, la "expiramos" estableciendo
 * una fecha pasada (1 de enero de 1970)
 */
function eliminarCookie(nombre) {
    // Establecer fecha de expiración en el pasado
    document.cookie = nombre + "=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    console.log(`Cookie eliminada: ${nombre}`);
}

/**
 * Verifica si existen cookies del usuario y muestra mensaje de bienvenida
 * 
 * EXPLICACIÓN:
 * Se ejecuta al cargar la página para personalizar la experiencia
 */
function verificarCookiesExistentes() {
    const nombre = leerCookie(COOKIE_NOMBRE);
    const edad = leerCookie(COOKIE_EDAD);
    
    // Si existen ambas cookies, mostrar mensaje de bienvenida
    if (nombre && edad) {
        mostrarMensajeBienvenida(nombre, edad);
    }
}

/**
 * Muestra un mensaje de bienvenida personalizado
 * 
 * @param {string} nombre - Nombre del usuario
 * @param {string} edad - Edad del usuario
 */
function mostrarMensajeBienvenida(nombre, edad) {
    // Crear elemento para el mensaje
    const mensajeBienvenida = document.createElement('div');
    mensajeBienvenida.className = 'mensaje-bienvenida';
    mensajeBienvenida.innerHTML = `
        <div class="bienvenida-contenido">
            <span class="bienvenida-icono">👋</span>
            <div class="bienvenida-texto">
                <strong>¡Bienvenido de nuevo, ${nombre}!</strong>
                <p>Hemos recuperado tus datos anteriores para facilitar el proceso.</p>
            </div>
            <button class="bienvenida-cerrar" onclick="cerrarMensajeBienvenida()">✕</button>
        </div>
    `;
    
    // Insertar el mensaje después del header
    const header = document.querySelector('.header');
    header.insertAdjacentElement('afterend', mensajeBienvenida);
    
    // Auto-cerrar después de 8 segundos
    setTimeout(() => {
        cerrarMensajeBienvenida();
    }, 8000);
}

/**
 * Cierra el mensaje de bienvenida
 */
function cerrarMensajeBienvenida() {
    const mensaje = document.querySelector('.mensaje-bienvenida');
    if (mensaje) {
        mensaje.style.animation = 'desaparecer 0.3s ease';
        setTimeout(() => {
            mensaje.remove();
        }, 300);
    }
}

// ============================================================================
// FUNCIONES PARA LOCALSTORAGE
// ============================================================================

/**
 * Guarda un dato en localStorage
 * 
 * @param {string} clave - Clave para identificar el dato
 * @param {any} valor - Valor a almacenar (se convierte a string)
 * 
 * EXPLICACIÓN:
 * localStorage almacena datos sin fecha de expiración
 * Los datos persisten incluso después de cerrar el navegador
 * Se limpia solo manualmente o al limpiar el navegador
 */
function guardarEnLocalStorage(clave, valor) {
    try {
        // localStorage solo acepta strings, por eso convertimos
        localStorage.setItem(clave, valor);
        console.log(`Guardado en localStorage: ${clave} = ${valor}`);
    } catch (error) {
        console.error('Error al guardar en localStorage:', error);
    }
}

/**
 * Lee un dato de localStorage
 * 
 * @param {string} clave - Clave del dato a leer
 * @returns {string|null} - Valor almacenado o null si no existe
 */
function leerDeLocalStorage(clave) {
    try {
        return localStorage.getItem(clave);
    } catch (error) {
        console.error('Error al leer de localStorage:', error);
        return null;
    }
}

/**
 * Elimina un dato específico de localStorage
 * 
 * @param {string} clave - Clave del dato a eliminar
 */
function eliminarDeLocalStorage(clave) {
    try {
        localStorage.removeItem(clave);
        console.log(`Eliminado de localStorage: ${clave}`);
    } catch (error) {
        console.error('Error al eliminar de localStorage:', error);
    }
}

/**
 * Limpia todo el localStorage relacionado con el formulario
 */
function limpiarLocalStorage() {
    Object.values(LOCAL_STORAGE_KEYS).forEach(clave => {
        eliminarDeLocalStorage(clave);
    });
}

// ============================================================================
// FUNCIONES PARA SESSIONSTORAGE
// ============================================================================

/**
 * Guarda un dato en sessionStorage
 * 
 * @param {string} clave - Clave para identificar el dato
 * @param {any} valor - Valor a almacenar
 * 
 * EXPLICACIÓN:
 * sessionStorage es similar a localStorage pero con una diferencia clave:
 * Los datos se eliminan automáticamente al cerrar la pestaña/ventana
 * Ideal para datos temporales de una sesión de trabajo
 */
function guardarEnSessionStorage(clave, valor) {
    try {
        sessionStorage.setItem(clave, valor);
        console.log(`Guardado en sessionStorage: ${clave} = ${valor}`);
    } catch (error) {
        console.error('Error al guardar en sessionStorage:', error);
    }
}

/**
 * Lee un dato de sessionStorage
 * 
 * @param {string} clave - Clave del dato a leer
 * @returns {string|null} - Valor almacenado o null si no existe
 */
function leerDeSessionStorage(clave) {
    try {
        return sessionStorage.getItem(clave);
    } catch (error) {
        console.error('Error al leer de sessionStorage:', error);
        return null;
    }
}

/**
 * Elimina un dato específico de sessionStorage
 * 
 * @param {string} clave - Clave del dato a eliminar
 */
function eliminarDeSessionStorage(clave) {
    try {
        sessionStorage.removeItem(clave);
        console.log(`Eliminado de sessionStorage: ${clave}`);
    } catch (error) {
        console.error('Error al eliminar de sessionStorage:', error);
    }
}

/**
 * Limpia todo el sessionStorage relacionado con el formulario
 */
function limpiarSessionStorage() {
    Object.values(SESSION_STORAGE_KEYS).forEach(clave => {
        eliminarDeSessionStorage(clave);
    });
}

// ============================================================================
// SISTEMA DE GUARDADO AUTOMÁTICO
// ============================================================================

/**
 * Guarda los datos del formulario en el almacenamiento apropiado
 * Se ejecuta cada vez que el usuario modifica un campo
 */
function guardarDatosFormulario() {
    // COOKIES: Nombre y Edad (duración 7 días)
    const nombre = document.getElementById('nombre')?.value;
    const edad = document.getElementById('edad')?.value;
    
    if (nombre) {
        crearCookie(COOKIE_NOMBRE, nombre, COOKIE_DURACION_DIAS);
    }
    if (edad) {
        crearCookie(COOKIE_EDAD, edad, COOKIE_DURACION_DIAS);
    }
    
    // LOCALSTORAGE: Datos estables
    const vivienda = document.getElementById('vivienda')?.value;
    const dieta = document.getElementById('dieta')?.value;
    const consumoLocal = document.getElementById('consumo_local')?.value;
    
    if (vivienda) {
        guardarEnLocalStorage(LOCAL_STORAGE_KEYS.vivienda, vivienda);
    }
    if (dieta) {
        guardarEnLocalStorage(LOCAL_STORAGE_KEYS.dieta, dieta);
    }
    if (consumoLocal) {
        guardarEnLocalStorage(LOCAL_STORAGE_KEYS.consumo_local, consumoLocal);
    }
    
    // Guardar compras sostenibles (checkboxes)
    const comprasSostenibles = Array.from(
        document.querySelectorAll('input[name="compras_sostenibles[]"]:checked')
    ).map(cb => cb.value);
    
    if (comprasSostenibles.length > 0) {
        guardarEnLocalStorage(
            LOCAL_STORAGE_KEYS.compras_sostenibles, 
            JSON.stringify(comprasSostenibles)
        );
    }
    
    // SESSIONSTORAGE: Datos temporales
    const consumoElectrico = document.getElementById('consumo_electrico')?.value;
    const kilometraje = document.getElementById('kilometraje')?.value;
    const consumoAgua = document.getElementById('consumo_agua')?.value;
    
    if (consumoElectrico) {
        guardarEnSessionStorage(SESSION_STORAGE_KEYS.consumo_electrico, consumoElectrico);
    }
    if (kilometraje) {
        guardarEnSessionStorage(SESSION_STORAGE_KEYS.kilometraje, kilometraje);
    }
    if (consumoAgua) {
        guardarEnSessionStorage(SESSION_STORAGE_KEYS.consumo_agua, consumoAgua);
    }
}

// ============================================================================
// SISTEMA DE RECUPERACIÓN DE DATOS
// ============================================================================

/**
 * Recupera todos los datos almacenados y rellena el formulario
 * Se ejecuta automáticamente al cargar la página
 */
function recuperarDatosAlmacenados() {
    console.log('Recuperando datos almacenados...');
    
    // RECUPERAR COOKIES
    const nombre = leerCookie(COOKIE_NOMBRE);
    const edad = leerCookie(COOKIE_EDAD);
    
    if (nombre) {
        const inputNombre = document.getElementById('nombre');
        if (inputNombre) {
            inputNombre.value = nombre;
            console.log(`Nombre recuperado: ${nombre}`);
        }
    }
    
    if (edad) {
        const inputEdad = document.getElementById('edad');
        if (inputEdad) {
            inputEdad.value = edad;
            console.log(`Edad recuperada: ${edad}`);
        }
    }
    
    // RECUPERAR LOCALSTORAGE
    const vivienda = leerDeLocalStorage(LOCAL_STORAGE_KEYS.vivienda);
    const dieta = leerDeLocalStorage(LOCAL_STORAGE_KEYS.dieta);
    const consumoLocal = leerDeLocalStorage(LOCAL_STORAGE_KEYS.consumo_local);
    const comprasSostenibles = leerDeLocalStorage(LOCAL_STORAGE_KEYS.compras_sostenibles);
    
    if (vivienda) {
        const selectVivienda = document.getElementById('vivienda');
        if (selectVivienda) {
            selectVivienda.value = vivienda;
            console.log(`Vivienda recuperada: ${vivienda}`);
        }
    }
    
    if (dieta) {
        const selectDieta = document.getElementById('dieta');
        if (selectDieta) {
            selectDieta.value = dieta;
            console.log(`Dieta recuperada: ${dieta}`);
        }
    }
    
    if (consumoLocal) {
        const inputConsumoLocal = document.getElementById('consumo_local');
        if (inputConsumoLocal) {
            inputConsumoLocal.value = consumoLocal;
            console.log(`Consumo local recuperado: ${consumoLocal}`);
        }
    }
    
    if (comprasSostenibles) {
        try {
            const comprasArray = JSON.parse(comprasSostenibles);
            comprasArray.forEach(valor => {
                const checkbox = document.querySelector(
                    `input[name="compras_sostenibles[]"][value="${valor}"]`
                );
                if (checkbox) {
                    checkbox.checked = true;
                }
            });
            console.log(`Compras sostenibles recuperadas: ${comprasArray.length} elementos`);
        } catch (error) {
            console.error('Error al recuperar compras sostenibles:', error);
        }
    }
    
    // RECUPERAR SESSIONSTORAGE
    const consumoElectrico = leerDeSessionStorage(SESSION_STORAGE_KEYS.consumo_electrico);
    const kilometraje = leerDeSessionStorage(SESSION_STORAGE_KEYS.kilometraje);
    const consumoAgua = leerDeSessionStorage(SESSION_STORAGE_KEYS.consumo_agua);
    
    if (consumoElectrico) {
        const inputConsumoElectrico = document.getElementById('consumo_electrico');
        if (inputConsumoElectrico) {
            inputConsumoElectrico.value = consumoElectrico;
            console.log(`Consumo eléctrico recuperado: ${consumoElectrico}`);
        }
    }
    
    if (kilometraje) {
        const inputKilometraje = document.getElementById('kilometraje');
        if (inputKilometraje) {
            inputKilometraje.value = kilometraje;
            console.log(`Kilometraje recuperado: ${kilometraje}`);
        }
    }
    
    if (consumoAgua) {
        const inputConsumoAgua = document.getElementById('consumo_agua');
        if (inputConsumoAgua) {
            inputConsumoAgua.value = consumoAgua;
            console.log(`Consumo de agua recuperado: ${consumoAgua}`);
        }
    }
    
    console.log('Recuperación de datos completada');
}

// ============================================================================
// MENÚ DE CONFIGURACIÓN Y LIMPIEZA DE DATOS
// ============================================================================

/**
 * Limpia todos los datos almacenados (cookies, localStorage y sessionStorage)
 */
function limpiarTodosLosDatos() {
    // Mostrar confirmación antes de limpiar
    const confirmacion = confirm(
        '¿Estás seguro de que deseas eliminar todos los datos guardados?\n\n' +
        'Esto incluye:\n' +
        '• Cookies (nombre y edad)\n' +
        '• Datos estables (vivienda, dieta, consumo local)\n' +
        '• Datos temporales (consumos y kilometraje)\n\n' +
        'Esta acción no se puede deshacer.'
    );
    
    if (!confirmacion) {
        return; // Usuario canceló
    }
    
    // Limpiar cookies
    eliminarCookie(COOKIE_NOMBRE);
    eliminarCookie(COOKIE_EDAD);
    
    // Limpiar localStorage
    limpiarLocalStorage();
    
    // Limpiar sessionStorage
    limpiarSessionStorage();
    
    // Limpiar formulario
    const formulario = document.getElementById('miformulario');
    if (formulario) {
        formulario.reset();
    }
    
    // Mostrar mensaje de confirmación
    mostrarMensajeExito('Todos los datos han sido eliminados correctamente.');
    
    console.log('Todos los datos han sido limpiados');
}

/**
 * Muestra un mensaje de éxito temporal
 * 
 * @param {string} mensaje - Mensaje a mostrar
 */
function mostrarMensajeExito(mensaje) {
    const mensajeDiv = document.createElement('div');
    mensajeDiv.className = 'mensaje-exito';
    mensajeDiv.innerHTML = `
        <div class="mensaje-exito-contenido">
            <span class="mensaje-exito-icono">✓</span>
            <span>${mensaje}</span>
        </div>
    `;
    
    document.body.appendChild(mensajeDiv);
    
    // Auto-eliminar después de 3 segundos
    setTimeout(() => {
        mensajeDiv.style.animation = 'desaparecer 0.3s ease';
        setTimeout(() => {
            mensajeDiv.remove();
        }, 300);
    }, 3000);
}

/**
 * Alterna la visibilidad del menú de configuración
 */
function toggleMenuConfiguracion() {
    const menu = document.getElementById('menu-configuracion');
    if (menu) {
        menu.classList.toggle('activo');
    }
}

/**
 * Muestra información sobre los datos almacenados
 */
function mostrarInfoDatos() {
    // Contar datos almacenados
    let cookiesCount = 0;
    let localStorageCount = 0;
    let sessionStorageCount = 0;
    
    // Contar cookies
    if (leerCookie(COOKIE_NOMBRE)) cookiesCount++;
    if (leerCookie(COOKIE_EDAD)) cookiesCount++;
    
    // Contar localStorage
    Object.values(LOCAL_STORAGE_KEYS).forEach(clave => {
        if (leerDeLocalStorage(clave)) localStorageCount++;
    });
    
    // Contar sessionStorage
    Object.values(SESSION_STORAGE_KEYS).forEach(clave => {
        if (leerDeSessionStorage(clave)) sessionStorageCount++;
    });
    
    const mensaje = `
📊 INFORMACIÓN DE DATOS ALMACENADOS

🍪 Cookies: ${cookiesCount} elementos
   • Nombre y edad del usuario
   • Duración: 7 días

💾 LocalStorage: ${localStorageCount} elementos
   • Datos estables (vivienda, dieta, etc.)
   • Persisten indefinidamente

⏱️ SessionStorage: ${sessionStorageCount} elementos
   • Datos temporales (consumos)
   • Se borran al cerrar la pestaña
    `;
    
    alert(mensaje);
}

// ============================================================================
// EVENTOS Y CONFIGURACIÓN AUTOMÁTICA
// ============================================================================

/**
 * Configura los event listeners para guardado automático
 * Se ejecuta cuando el DOM está completamente cargado
 */
function configurarEventListeners() {
    // Obtener todos los campos del formulario
    const campos = [
        'nombre', 'edad', 'vivienda', 'consumo_electrico',
        'transporte', 'kilometraje', 'consumo_agua',
        'consumo_local', 'dieta'
    ];
    
    // Agregar event listener a cada campo
    campos.forEach(nombreCampo => {
        const campo = document.getElementById(nombreCampo);
        if (campo) {
            // Guardar al cambiar el valor (input event)
            campo.addEventListener('input', guardarDatosFormulario);
            // También guardar al perder el foco (blur event)
            campo.addEventListener('blur', guardarDatosFormulario);
        }
    });
    
    // Event listener para checkboxes de compras sostenibles
    const checkboxesCompras = document.querySelectorAll('input[name="compras_sostenibles[]"]');
    checkboxesCompras.forEach(checkbox => {
        checkbox.addEventListener('change', guardarDatosFormulario);
    });
    
    console.log('Event listeners configurados para guardado automático');
}

/**
 * Inicialización al cargar la página
 * Se ejecuta automáticamente cuando el DOM está listo
 */
document.addEventListener('DOMContentLoaded', function() {
    console.log('Iniciando sistema de gestión de datos...');
    
    // 1. Verificar cookies existentes y mostrar bienvenida
    verificarCookiesExistentes();
    
    // 2. Recuperar todos los datos almacenados
    recuperarDatosAlmacenados();
    
    // 3. Configurar guardado automático
    configurarEventListeners();
    
    console.log('Sistema de gestión de datos inicializado correctamente');
});

// ============================================================================
// FUNCIONES AUXILIARES
// ============================================================================

/**
 * Exporta los datos actuales del formulario como JSON
 * Útil para debug o backup
 * 
 * @returns {object} - Objeto con todos los datos del formulario
 */
function exportarDatosFormulario() {
    return {
        cookies: {
            nombre: leerCookie(COOKIE_NOMBRE),
            edad: leerCookie(COOKIE_EDAD)
        },
        localStorage: {
            vivienda: leerDeLocalStorage(LOCAL_STORAGE_KEYS.vivienda),
            dieta: leerDeLocalStorage(LOCAL_STORAGE_KEYS.dieta),
            consumo_local: leerDeLocalStorage(LOCAL_STORAGE_KEYS.consumo_local),
            compras_sostenibles: leerDeLocalStorage(LOCAL_STORAGE_KEYS.compras_sostenibles)
        },
        sessionStorage: {
            consumo_electrico: leerDeSessionStorage(SESSION_STORAGE_KEYS.consumo_electrico),
            kilometraje: leerDeSessionStorage(SESSION_STORAGE_KEYS.kilometraje),
            consumo_agua: leerDeSessionStorage(SESSION_STORAGE_KEYS.consumo_agua)
        }
    };
}

/**
 * Muestra en consola todos los datos almacenados
 * Útil para debugging
 */
function debugDatosAlmacenados() {
    console.log('=== DATOS ALMACENADOS ===');
    console.log(JSON.stringify(exportarDatosFormulario(), null, 2));
}