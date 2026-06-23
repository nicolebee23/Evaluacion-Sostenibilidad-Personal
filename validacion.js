/**
 * VALIDACIÃ“N DE FORMULARIO DE SOSTENIBILIDAD
 * 
 * CARACTERÃSTICAS:
 * - ValidaciÃ³n en tiempo real mientras el usuario completa el formulario
 * - ValidaciÃ³n completa al enviar el formulario
 * - Mensajes de error especÃ­ficos para cada campo
 * - Animaciones y efectos visuales para mejorar la experiencia
 * - CÃ¡lculo del nivel de sostenibilidad basado en las respuestas
 * 
 * ESTRUCTURA:
 * - Variables globales para elementos del DOM
 * - Funciones de validaciÃ³n especÃ­ficas para cada tipo de campo
 * - FunciÃ³n principal de validaciÃ³n del formulario
 * - Manejadores de eventos para interacciÃ³n del usuario
 * - FunciÃ³n para calcular el nivel de sostenibilidad
 */

// ============================================================================
// VARIABLES GLOBALES Y REFERENCIAS AL DOM
// ============================================================================

/**
 * Referencias a elementos del DOM
 * 
 * Almacenamos referencias a elementos que usaremos frecuentemente
 * para evitar bÃºsquedas repetidas en el DOM y mejorar el rendimiento
 */
const formulario = document.getElementById('miformulario');
const mensajeError = document.getElementById('mensajeError');
const botonEnviar = document.getElementById('enviar');
const botonLimpiar = document.getElementById('borrar');

/**
 * Referencias a todos los campos del formulario
 * 
 * Usamos querySelectorAll para obtener mÃºltiples elementos
 * y getElementById para elementos Ãºnicos
 */
const nombreInput = document.getElementById('nombre');
const edadInput = document.getElementById('edad');
const viviendaSelect = document.getElementById('vivienda');
const consumoElectricoInput = document.getElementById('consumo_electrico');
const transporteSelect = document.getElementById('transporte');
const kilometrajeInput = document.getElementById('kilometraje');
const consumoAguaInput = document.getElementById('consumo_agua');
const consumoLocalInput = document.getElementById('consumo_local');
const dietaSelect = document.getElementById('dieta');

// Referencias a grupos de radio buttons
const energiaRenovableRadios = document.getElementsByName('energia_renovable');
const compostajeRadios = document.getElementsByName('compostaje');

// Referencias a grupos de checkboxes
const reciclajeCheckboxes = document.getElementsByName('reciclaje[]');
const ahorroAguaCheckboxes = document.getElementsByName('ahorro_agua[]');
const comprasSosteniblesCheckboxes = document.getElementsByName('compras_sostenibles[]');

// ============================================================================
// FUNCIONES DE VALIDACIÃ“N ESPECÃFICAS
// ============================================================================

/**
 * Valida el campo de nombre
 * @param {HTMLInputElement} input - Elemento input del nombre
 * @returns {boolean} - True si es vÃ¡lido, false si no
 */
function validarNombre(input) {
    // ExpresiÃ³n regular para validar nombre (letras, espacios, acentos)
    const nombreRegex = /^[A-Za-zÃ¡Ã©Ã­Ã³ÃºÃÃ‰ÃÃ“ÃšÃ±Ã‘\s]{2,30}$/;
    
    // Verificar si el campo estÃ¡ vacÃ­o
    if (input.value.trim() === '') {
        mostrarErrorCampo(input, 'El nombre es obligatorio');
        return false;
    }
    
    // Verificar si cumple con el patrÃ³n
    if (!nombreRegex.test(input.value)) {
        mostrarErrorCampo(input, 'El nombre debe contener entre 2 y 30 letras (se permiten acentos y espacios)');
        return false;
    }
    
    // Si pasa todas las validaciones
    mostrarExitoCampo(input);
    return true;
}

/**
 * Valida el campo de edad
 * @param {HTMLInputElement} input - Elemento input de la edad
 * @returns {boolean} - True si es vÃ¡lido, false si no
 */
function validarEdad(input) {
    const edad = parseInt(input.value);
    
    // Verificar si el campo estÃ¡ vacÃ­o
    if (input.value.trim() === '') {
        mostrarErrorCampo(input, 'La edad es obligatoria');
        return false;
    }
    
    // Verificar si es un nÃºmero
    if (isNaN(edad)) {
        mostrarErrorCampo(input, 'La edad debe ser un nÃºmero vÃ¡lido');
        return false;
    }
    
    // Verificar rango de edad
    if (edad < 18 || edad > 100) {
        mostrarErrorCampo(input, 'La edad debe estar entre 18 y 100 aÃ±os');
        return false;
    }
    
    // Si pasa todas las validaciones
    mostrarExitoCampo(input);
    return true;
}

/**
 * Valida un campo select
 * @param {HTMLSelectElement} select - Elemento select a validar
 * @param {string} nombreCampo - Nombre del campo para mensajes de error
 * @returns {boolean} - True si es vÃ¡lido, false si no
 */
function validarSelect(select, nombreCampo) {
    // Verificar si se ha seleccionado una opciÃ³n vÃ¡lida
    if (select.value === '') {
        mostrarErrorCampo(select, `Debe seleccionar una opciÃ³n en ${nombreCampo}`);
        return false;
    }
    
    // Si es vÃ¡lido
    mostrarExitoCampo(select);
    return true;
}

/**
 * Valida un campo numÃ©rico con rango especÃ­fico
 * @param {HTMLInputElement} input - Elemento input a validar
 * @param {string} nombreCampo - Nombre del campo para mensajes de error
 * @param {number} min - Valor mÃ­nimo permitido
 * @param {number} max - Valor mÃ¡ximo permitido
 * @returns {boolean} - True si es vÃ¡lido, false si no
 */
function validarNumeroRango(input, nombreCampo, min, max) {
    const valor = parseFloat(input.value);
    
    // Verificar si el campo estÃ¡ vacÃ­o
    if (input.value.trim() === '') {
        mostrarErrorCampo(input, `El campo ${nombreCampo} es obligatorio`);
        return false;
    }
    
    // Verificar si es un nÃºmero
    if (isNaN(valor)) {
        mostrarErrorCampo(input, `${nombreCampo} debe ser un nÃºmero vÃ¡lido`);
        return false;
    }
    
    // Verificar rango
    if (valor < min || valor > max) {
        mostrarErrorCampo(input, `${nombreCampo} debe estar entre ${min} y ${max}`);
        return false;
    }
    
    // Si es vÃ¡lido
    mostrarExitoCampo(input);
    return true;
}

/**
 * Valida un grupo de radio buttons
 * @param {NodeList} radios - NodeList de radio buttons
 * @param {string} nombreCampo - Nombre del campo para mensajes de error
 * @returns {boolean} - True si es vÃ¡lido, false si no
 */
function validarRadioGroup(radios, nombreCampo) {
    let seleccionado = false;
    
    // Verificar si hay algÃºn radio button seleccionado
    for (const radio of radios) {
        if (radio.checked) {
            seleccionado = true;
            break;
        }
    }
    
    if (!seleccionado) {
        mostrarErrorGeneral(`Debe seleccionar una opciÃ³n en ${nombreCampo}`);
        return false;
    }
    
    return true;
}

/**
 * Valida un grupo de checkboxes
 * @param {NodeList} checkboxes - NodeList de checkboxes
 * @param {string} nombreCampo - Nombre del campo para mensajes de error
 * @param {boolean} requerido - Indica si debe seleccionarse al menos una opciÃ³n
 * @returns {boolean} - True si es vÃ¡lido, false si no
 */
function validarCheckboxGroup(checkboxes, nombreCampo, requerido = true) {
    let seleccionado = false;
    
    // Verificar si hay algÃºn checkbox seleccionado
    for (const checkbox of checkboxes) {
        if (checkbox.checked) {
            seleccionado = true;
            break;
        }
    }
    
    if (requerido && !seleccionado) {
        mostrarErrorGeneral(`Debe seleccionar al menos una opciÃ³n en ${nombreCampo}`);
        return false;
    }
    
    // ValidaciÃ³n especial para reciclaje: si se marca "No reciclo", no debe haber otras opciones marcadas
    if (nombreCampo === 'reciclaje') {
        const noReciclo = document.getElementById('reciclaje_ninguno').checked;
        const otrasOpciones = Array.from(checkboxes).filter(cb => cb.id !== 'reciclaje_ninguno' && cb.checked);
        
        if (noReciclo && otrasOpciones.length > 0) {
            mostrarErrorGeneral('No puede marcar "No reciclo" junto con otras opciones de reciclaje');
            return false;
        }
    }
    
    return true;
}

// ============================================================================
// FUNCIONES PARA MOSTRAR ESTADOS DE VALIDACIÃ“N
// ============================================================================

/**
 * Muestra un estado de error en un campo especÃ­fico
 * @param {HTMLElement} elemento - Elemento del formulario
 * @param {string} mensaje - Mensaje de error a mostrar
 */
function mostrarErrorCampo(elemento, mensaje) {
    // Eliminar clases anteriores
    elemento.classList.remove('success');
    elemento.classList.add('error');
    
    // AÃ±adir animaciÃ³n de shake
    elemento.classList.add('shake');
    
    // Eliminar animaciÃ³n despuÃ©s de completarse
    setTimeout(() => {
        elemento.classList.remove('shake');
    }, 300);
    
    // Mostrar mensaje de error
    mostrarErrorGeneral(mensaje);
}

/**
 * Muestra un estado de Ã©xito en un campo especÃ­fico
 * @param {HTMLElement} elemento - Elemento del formulario
 */
function mostrarExitoCampo(elemento) {
    // Eliminar clases anteriores
    elemento.classList.remove('error');
    elemento.classList.add('success');
}

/**
 * Muestra un mensaje de error general
 * @param {string} mensaje - Mensaje de error a mostrar
 */
function mostrarErrorGeneral(mensaje) {
    mensajeError.textContent = mensaje;
    mensajeError.classList.add('show');
}

/**
 * Oculta los mensajes de error
 */
function ocultarErrores() {
    mensajeError.textContent = '';
    mensajeError.classList.remove('show');
    
    // Eliminar clases de validaciÃ³n de todos los campos
    const campos = document.querySelectorAll('.form-input');
    campos.forEach(campo => {
        campo.classList.remove('error', 'success');
    });
}

// ============================================================================
// FUNCIÃ“N PRINCIPAL DE VALIDACIÃ“N DEL FORMULARIO
// ============================================================================

/**
 * Valida todo el formulario
 * @returns {boolean} - True si el formulario es vÃ¡lido, false si no
 */
function validarFormulario() {
    let esValido = true;
    
    // Limpiar errores anteriores
    ocultarErrores();
    
    // Validar campos de texto y numÃ©ricos
    esValido = validarNombre(nombreInput) && esValido;
    esValido = validarEdad(edadInput) && esValido;
    esValido = validarNumeroRango(consumoElectricoInput, 'consumo elÃ©ctrico', 50, 2000) && esValido;
    esValido = validarNumeroRango(kilometrajeInput, 'kilometraje', 0, 1000) && esValido;
    esValido = validarNumeroRango(consumoAguaInput, 'consumo de agua', 1000, 50000) && esValido;
    esValido = validarNumeroRango(consumoLocalInput, 'consumo local', 0, 100) && esValido;
    
    // Validar campos select
    esValido = validarSelect(viviendaSelect, 'tipo de vivienda') && esValido;
    esValido = validarSelect(transporteSelect, 'medio de transporte') && esValido;
    esValido = validarSelect(dietaSelect, 'tipo de dieta') && esValido;
    
    // Validar grupos de radio buttons
    esValido = validarRadioGroup(energiaRenovableRadios, 'uso de energÃ­a renovable') && esValido;
    esValido = validarRadioGroup(compostajeRadios, 'prÃ¡ctica de compostaje') && esValido;
    
    // Validar grupos de checkboxes
    esValido = validarCheckboxGroup(reciclajeCheckboxes, 'prÃ¡cticas de reciclaje') && esValido;
    esValido = validarCheckboxGroup(ahorroAguaCheckboxes, 'hÃ¡bitos de ahorro de agua', false) && esValido;
    esValido = validarCheckboxGroup(comprasSosteniblesCheckboxes, 'compras sostenibles', false) && esValido;
    
    return esValido;
}

// ============================================================================
// FUNCIÃ“N PARA CALCULAR NIVEL DE SOSTENIBILIDAD
// ============================================================================

/**
 * Calcula el nivel de sostenibilidad basado en las respuestas del formulario
 * @returns {Object} - Objeto con puntuaciÃ³n y nivel de sostenibilidad
 */
function calcularSostenibilidad() {
    let puntuacion = 0;
    let puntuacionMaxima = 100;
    
    // 1. Consumo de energÃ­a (mÃ¡ximo 20 puntos)
    const consumoElectrico = parseInt(consumoElectricoInput.value);
    if (consumoElectrico <= 100) {
        puntuacion += 20; // Consumo muy bajo
    } else if (consumoElectrico <= 200) {
        puntuacion += 15; // Consumo bajo
    } else if (consumoElectrico <= 400) {
        puntuacion += 10; // Consumo medio
    } else if (consumoElectrico <= 600) {
        puntuacion += 5; // Consumo alto
    }
    // No se aÃ±aden puntos para consumo muy alto (>600 kWh)
    
    // EnergÃ­a renovable
    const energiaRenovable = document.querySelector('input[name="energia_renovable"]:checked').value;
    if (energiaRenovable === 'si') {
        puntuacion += 5;
    } else if (energiaRenovable === 'parcial') {
        puntuacion += 2.5;
    }
    
    // 2. Transporte (mÃ¡ximo 20 puntos)
    const transporte = transporteSelect.value;
    if (transporte === 'caminar' || transporte === 'bicicleta') {
        puntuacion += 15; // Transporte no motorizado
    } else if (transporte === 'transporte_publico') {
        puntuacion += 10; // Transporte pÃºblico
    } else if (transporte === 'coche_compartido') {
        puntuacion += 5; // Coche compartido
    }
    // No se aÃ±aden puntos para coche propio o moto
    
    // Kilometraje semanal
    const kilometraje = parseInt(kilometrajeInput.value);
    if (kilometraje <= 50) {
        puntuacion += 5; // Kilometraje bajo
    } else if (kilometraje <= 100) {
        puntuacion += 2.5; // Kilometraje medio
    }
    // No se aÃ±aden puntos para kilometraje alto (>100 km)
    
    // 3. GestiÃ³n de residuos (mÃ¡ximo 20 puntos)
    const reciclajeSeleccionados = Array.from(reciclajeCheckboxes).filter(cb => cb.checked);
    const noRecicla = document.getElementById('reciclaje_ninguno').checked;
    
    if (!noRecicla) {
        // Puntos por cada tipo de reciclaje (mÃ¡ximo 4 tipos)
        puntuacion += Math.min(reciclajeSeleccionados.length * 2, 8);
    }
    
    // Compostaje
    const compostaje = document.querySelector('input[name="compostaje"]:checked').value;
    if (compostaje === 'si') {
        puntuacion += 5;
    }
    
    // 4. Consumo de agua (mÃ¡ximo 15 puntos)
    const consumoAgua = parseInt(consumoAguaInput.value);
    if (consumoAgua <= 5000) {
        puntuacion += 10; // Consumo muy bajo
    } else if (consumoAgua <= 10000) {
        puntuacion += 7; // Consumo bajo
    } else if (consumoAgua <= 15000) {
        puntuacion += 4; // Consumo medio
    } else if (consumoAgua <= 20000) {
        puntuacion += 2; // Consumo alto
    }
    // No se aÃ±aden puntos para consumo muy alto (>20000 litros)
    
    // HÃ¡bitos de ahorro de agua
    const ahorroAguaSeleccionados = Array.from(ahorroAguaCheckboxes).filter(cb => cb.checked);
    puntuacion += Math.min(ahorroAguaSeleccionados.length, 5); // MÃ¡ximo 5 puntos
    
    // 5. HÃ¡bitos de consumo (mÃ¡ximo 20 puntos)
    const dieta = dietaSelect.value;
    if (dieta === 'vegano') {
        puntuacion += 10; // Dieta vegana
    } else if (dieta === 'vegetariano') {
        puntuacion += 7; // Dieta vegetariana
    } else if (dieta === 'pescetariano') {
        puntuacion += 5; // Dieta pescetariana
    } else if (dieta === 'flexitariano') {
        puntuacion += 3; // Dieta flexitariana
    }
    // No se aÃ±aden puntos para dieta omnÃ­vora
    
    // Consumo local
    const consumoLocal = parseInt(consumoLocalInput.value);
    if (consumoLocal >= 75) {
        puntuacion += 5; // Consumo local muy alto
    } else if (consumoLocal >= 50) {
        puntuacion += 3; // Consumo local alto
    } else if (consumoLocal >= 25) {
        puntuacion += 1; // Consumo local medio
    }
    // No se aÃ±aden puntos para consumo local bajo (<25%)
    
    // Compras sostenibles
    const comprasSosteniblesSeleccionados = Array.from(comprasSosteniblesCheckboxes).filter(cb => cb.checked);
    puntuacion += Math.min(comprasSosteniblesSeleccionados.length * 2, 5); // MÃ¡ximo 5 puntos
    
    // Determinar nivel de sostenibilidad
    let nivel;
    if (puntuacion >= 80) {
        nivel = 'Excelente';
    } else if (puntuacion >= 60) {
        nivel = 'Muy bueno';
    } else if (puntuacion >= 40) {
        nivel = 'Bueno';
    } else if (puntuacion >= 20) {
        nivel = 'Regular';
    } else {
        nivel = 'Necesita mejorar';
    }
    
    return {
        puntuacion: Math.round(puntuacion),
        nivel: nivel,
        puntuacionMaxima: puntuacionMaxima
    };
}

// ============================================================================
// MANEJADORES DE EVENTOS
// ============================================================================

/**
 * Evento de envÃ­o del formulario
 * - Previene el envÃ­o por defecto
 * - Valida todos los campos
 * - Si es vÃ¡lido, calcula la sostenibilidad y muestra resultados
 */
formulario.addEventListener('submit', function(event) {
    // Prevenir envÃ­o por defecto
    event.preventDefault();
    
    // Validar formulario
    if (validarFormulario()) {
        // Calcular nivel de sostenibilidad
        const resultado = calcularSostenibilidad();
        
        // Mostrar resultados
        mostrarResultados(resultado);
    }
});

/**
 * Evento de reseteo del formulario
 * - Limpia todos los campos
 * - Oculta mensajes de error
 */
formulario.addEventListener('reset', function() {
    // Ocultar mensajes de error
    ocultarErrores();
    
    // Eliminar clases de validaciÃ³n de todos los campos
    const campos = document.querySelectorAll('.form-input');
    campos.forEach(campo => {
        campo.classList.remove('error', 'success');
    });
});

/**
 * Eventos de validaciÃ³n en tiempo real para campos de texto
 * - Se activan cuando el usuario pierde el foco del campo
 */
nombreInput.addEventListener('blur', function() {
    validarNombre(this);
});

edadInput.addEventListener('blur', function() {
    validarEdad(this);
});

consumoElectricoInput.addEventListener('blur', function() {
    validarNumeroRango(this, 'consumo elÃ©ctrico', 50, 2000);
});

kilometrajeInput.addEventListener('blur', function() {
    validarNumeroRango(this, 'kilometraje', 0, 1000);
});

consumoAguaInput.addEventListener('blur', function() {
    validarNumeroRango(this, 'consumo de agua', 1000, 50000);
});

consumoLocalInput.addEventListener('blur', function() {
    validarNumeroRango(this, 'consumo local', 0, 100);
});

/**
 * Eventos de validaciÃ³n en tiempo real para campos select
 * - Se activan cuando el usuario cambia la selecciÃ³n
 */
viviendaSelect.addEventListener('change', function() {
    validarSelect(this, 'tipo de vivienda');
});

transporteSelect.addEventListener('change', function() {
    validarSelect(this, 'medio de transporte');
});

dietaSelect.addEventListener('change', function() {
    validarSelect(this, 'tipo de dieta');
});

/**
 * Evento de validaciÃ³n para checkboxes de reciclaje
 * - Especial para manejar la exclusividad de "No reciclo"
 */
reciclajeCheckboxes.forEach(checkbox => {
    checkbox.addEventListener('change', function() {
        // Si se marca "No reciclo", desmarcar las demÃ¡s opciones
        if (this.id === 'reciclaje_ninguno' && this.checked) {
            reciclajeCheckboxes.forEach(cb => {
                if (cb.id !== 'reciclaje_ninguno') {
                    cb.checked = false;
                }
            });
        }
        // Si se marca cualquier otra opciÃ³n, desmarcar "No reciclo"
        else if (this.id !== 'reciclaje_ninguno' && this.checked) {
            document.getElementById('reciclaje_ninguno').checked = false;
        }
    });
});

// ============================================================================
// FUNCIÃ“N PARA MOSTRAR RESULTADOS
// ============================================================================

/**
 * Muestra los resultados de la evaluaciÃ³n de sostenibilidad
 * @param {Object} resultado - Objeto con puntuaciÃ³n y nivel de sostenibilidad
 */
function mostrarResultados(resultado) {
    // Crear un contenedor para los resultados
    const resultadosDiv = document.createElement('div');
    resultadosDiv.className = 'resultados-container';
    
    // Determinar clase CSS segÃºn el nivel
    let claseResultado = '';
    switch (resultado.nivel) {
        case 'Excelente':
            claseResultado = 'resultado-excelente';
            break;
        case 'Muy bueno':
            claseResultado = 'resultado-muy-bueno';
            break;
        case 'Bueno':
            claseResultado = 'resultado-bueno';
            break;
        case 'Regular':
            claseResultado = 'resultado-regular';
            break;
        case 'Necesita mejorar':
            claseResultado = 'resultado-mejorar';
            break;
    }
    
    // Construir HTML de resultados
    resultadosDiv.innerHTML = `
        <div class="resultados-header">
            <h3>Resultados de tu EvaluaciÃ³n de Sostenibilidad</h3>
        </div>
        <div class="resultados-content">
            <div class="puntuacion ${claseResultado}">
                <span class="puntuacion-numero">${resultado.puntuacion}</span>
                <span class="puntuacion-max">/ ${resultado.puntuacionMaxima}</span>
            </div>
            <div class="nivel ${claseResultado}">
                <h4>Nivel de Sostenibilidad: ${resultado.nivel}</h4>
            </div>
            <div class="recomendaciones">
                ${generarRecomendaciones(resultado.nivel)}
            </div>
        </div>
        <div class="resultados-footer">
            <button type="button" class="btn btn-primary" id="nueva-evaluacion">
                <span class="btn-icon">ðŸ”„</span>
                Nueva EvaluaciÃ³n
            </button>
            <button type="button" class="btn btn-secondary" id="compartir-resultados">
                <span class="btn-icon">ðŸ“¤</span>
                Compartir Resultados
            </button>
        </div>
    `;
    
    // AÃ±adir estilos CSS para los resultados
    const estilosResultados = `
        <style>
            .resultados-container {
                background-color: white;
                border-radius: var(--border-radius);
                box-shadow: var(--shadow);
                padding: var(--spacing-lg);
                margin-top: var(--spacing-xl);
                animation: slideDown 0.5s ease;
            }
            
            .resultados-header {
                text-align: center;
                margin-bottom: var(--spacing-lg);
                border-bottom: 2px solid var(--primary-color);
                padding-bottom: var(--spacing-md);
            }
            
            .resultados-header h3 {
                color: var(--primary-color);
                font-size: 1.5rem;
            }
            
            .resultados-content {
                text-align: center;
                margin-bottom: var(--spacing-lg);
            }
            
            .puntuacion {
                font-size: 3rem;
                font-weight: bold;
                margin: var(--spacing-lg) 0;
            }
            
            .puntuacion-numero {
                font-size: 4rem;
            }
            
            .puntuacion-max {
                font-size: 2rem;
                opacity: 0.7;
            }
            
            .resultado-excelente {
                color: #27ae60;
            }
            
            .resultado-muy-bueno {
                color: #2ecc71;
            }
            
            .resultado-bueno {
                color: #3498db;
            }
            
            .resultado-regular {
                color: #f39c12;
            }
            
            .resultado-mejorar {
                color: #e74c3c;
            }
            
            .nivel h4 {
                font-size: 1.25rem;
                margin-bottom: var(--spacing-lg);
            }
            
            .recomendaciones {
                text-align: left;
                background-color: rgba(39, 174, 96, 0.1);
                padding: var(--spacing-md);
                border-radius: var(--border-radius-sm);
                margin-top: var(--spacing-lg);
            }
            
            .recomendaciones h5 {
                color: var(--primary-color);
                margin-bottom: var(--spacing-sm);
            }
            
            .recomendaciones ul {
                padding-left: var(--spacing-lg);
            }
            
            .recomendaciones li {
                margin-bottom: var(--spacing-xs);
            }
            
            .resultados-footer {
                display: flex;
                gap: var(--spacing-md);
                justify-content: center;
            }
        </style>
    `;
    
    // AÃ±adir estilos al head
    document.head.insertAdjacentHTML('beforeend', estilosResultados);
    
    // Ocultar formulario
    formulario.style.display = 'none';
    
    // AÃ±adir resultados despuÃ©s del formulario
    formulario.parentNode.insertBefore(resultadosDiv, formulario.nextSibling);
    
    // AÃ±adir event listeners a los botones de resultados
    document.getElementById('nueva-evaluacion').addEventListener('click', function() {
        // Eliminar contenedor de resultados
        resultadosDiv.remove();
        
        // Mostrar formulario
        formulario.style.display = 'block';
        
        // Resetear formulario
        formulario.reset();
        ocultarErrores();
    });
    
    document.getElementById('compartir-resultados').addEventListener('click', function() {
        // Mensaje simple de compartir (en una aplicaciÃ³n real, esto abrirÃ­a opciones de compartir)
        alert('FunciÃ³n de compartir resultados. En una aplicaciÃ³n completa, esto permitirÃ­a compartir en redes sociales o por email.');
    });
}

/**
 * Genera recomendaciones basadas en el nivel de sostenibilidad
 * @param {string} nivel - Nivel de sostenibilidad
 * @returns {string} - HTML con las recomendaciones
 */
function generarRecomendaciones(nivel) {
    let recomendaciones = '';
    
    switch (nivel) {
        case 'Excelente':
            recomendaciones = `
                <h5>Â¡Felicidades!</h5>
                <p>Tus hÃ¡bitos de vida son excelentes para el planeta. Sigue asÃ­ y considera compartir tus prÃ¡cticas con amigos y familiares para inspirar a otros.</p>
                <ul>
                    <li>ContinÃºa con tu excelente gestiÃ³n de residuos</li>
                    <li>MantÃ©n tu consumo de energÃ­a y agua eficiente</li>
                    <li>Considera participar en iniciativas comunitarias de sostenibilidad</li>
                </ul>
            `;
            break;
        case 'Muy bueno':
            recomendaciones = `
                <h5>Â¡Muy bien hecho!</h5>
                <p>Tienes hÃ¡bitos muy sostenibles. Con pequeÃ±os ajustes podrÃ­as alcanzar un nivel excelente.</p>
                <ul>
                    <li>Intenta reducir un poco mÃ¡s tu consumo energÃ©tico</li>
                    <li>Considera aumentar el porcentaje de productos locales</li>
                    <li>Explora nuevas formas de reciclaje o compostaje</li>
                </ul>
            `;
            break;
        case 'Bueno':
            recomendaciones = `
                <h5>Â¡Buen trabajo!</h5>
                <p>EstÃ¡s en el camino correcto hacia un estilo de vida mÃ¡s sostenible. AquÃ­ hay algunas sugerencias para mejorar:</p>
                <ul>
                    <li>Reduce el consumo de energÃ­a desconectando aparatos que no usas</li>
                    <li>Intenta usar mÃ¡s el transporte pÃºblico o la bicicleta</li>
                    <li>Aumenta la frecuencia de reciclaje de diferentes materiales</li>
                    <li>Reduce el tiempo de las duchas para ahorrar agua</li>
                </ul>
            `;
            break;
        case 'Regular':
            recomendaciones = `
                <h5>Hay margen de mejora</h5>
                <p>Tienes algunas prÃ¡cticas sostenibles, pero hay muchas oportunidades para mejorar tu huella ecolÃ³gica:</p>
                <ul>
                    <li>Realiza una auditorÃ­a energÃ©tica en tu hogar para identificar consumos innecesarios</li>
                    <li>Establece un sistema de reciclaje completo en casa</li>
                    <li>Reduce el uso del coche privado, especialmente para trayectos cortos</li>
                    <li>Considera incorporar mÃ¡s alimentos de origen local y de temporada</li>
                    <li>Instala dispositivos de ahorro de agua como grifos aeradores o cisternas de doble descarga</li>
                </ul>
            `;
            break;
        case 'Necesita mejorar':
            recomendaciones = `
                <h5>Es hora de cambios importantes</h5>
                <p>Tu estilo de vida actual tiene un impacto significativo en el medio ambiente. Te recomendamos empezar con cambios pequeÃ±os pero consistentes:</p>
                <ul>
                    <li>Comienza a separar residuos para reciclaje (empieza con papel y plÃ¡stico)</li>
                    <li>Reduce tu consumo de energÃ­a apagando luces y desconectando aparatos</li>
                    <li>Intenta utilizar el transporte pÃºblico al menos 2-3 veces por semana</li>
                    <li>Reduce el tiempo de ducha a menos de 5 minutos</li>
                    <li>Compra productos locales al menos una vez por semana</li>
                    <li>Considera cambiar a bombillas LED de bajo consumo</li>
                    <li>Establece metas semanales de sostenibilidad y ve aumentando gradualmente</li>
                </ul>
            `;
            break;
    }
    
    return recomendaciones;
}

