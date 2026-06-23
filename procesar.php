<?php
/**
 * ============================================================================
 * PROCESAMIENTO DEL FORMULARIO DE SOSTENIBILIDAD
 * ============================================================================
 * 
 * DESCRIPCIÓN:
 * Este script PHP procesa los datos enviados desde el formulario de evaluación
 * de sostenibilidad personal. Realiza validaciones del lado del servidor como
 * segunda capa de seguridad y calcula el nivel de sostenibilidad del usuario.
 * 
 * CARACTERÍSTICAS:
 * - Validación de datos del lado del servidor
 * - Sanitización de entradas para prevenir inyección de código
 * - Cálculo del nivel de sostenibilidad
 * - Generación de página de resultados personalizada
 * - Manejo de errores robusto
 * 
 * FLUJO DEL SCRIPT:
 * 1. Verificar que la petición sea POST
 * 2. Recibir y sanitizar datos del formulario
 * 3. Validar todos los campos
 * 4. Calcular nivel de sostenibilidad
 * 5. Generar página de resultados
 * 
 * @author Nicole
 * @version 1.0
 */

// ============================================================================
// CONFIGURACIÓN INICIAL
// ============================================================================

/**
 * Configuración de charset para caracteres especiales (tildes, ñ, etc.)
 * Esto es especialmente importante para español
 */
header('Content-Type: text/html; charset=UTF-8');

/**
 * Iniciar sesión para poder usar variables de sesión si es necesario
 * Las sesiones permiten mantener datos entre diferentes páginas
 */
session_start();

/**
 * Configuración de reporte de errores
 * En producción, esto debería estar desactivado
 * En desarrollo, ayuda a identificar problemas
 */
error_reporting(E_ALL);
ini_set('display_errors', 1);

// ============================================================================
// VERIFICACIÓN DEL MÉTODO DE PETICIÓN
// ============================================================================

/**
 * Verificar que la petición sea de tipo POST
 * 
 * GET: Los datos viajan en la URL (visible, menos seguro)
 * POST: Los datos viajan en el cuerpo de la petición (no visible, más seguro)
 * 
 * Para formularios con datos sensibles o grandes, siempre usar POST
 */
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    // Si no es POST, mostrar error y detener ejecución
    die('<h1>Error 405: Método no permitido</h1><p>Esta página solo acepta peticiones POST.</p>');
}

// ============================================================================
// FUNCIONES DE VALIDACIÓN
// ============================================================================

/**
 * Función para sanitizar texto
 * Elimina etiquetas HTML y espacios en blanco al inicio/final
 * 
 * @param string $dato - Texto a sanitizar
 * @return string - Texto limpio y seguro
 */
function sanitizar_texto($dato) {
    // trim(): elimina espacios en blanco al inicio y final
    // strip_tags(): elimina etiquetas HTML y PHP para prevenir XSS
    // htmlspecialchars(): convierte caracteres especiales en entidades HTML
    return htmlspecialchars(strip_tags(trim($dato)), ENT_QUOTES, 'UTF-8');
}

/**
 * Función para validar nombre
 * Verifica que el nombre cumpla con los requisitos
 * 
 * @param string $nombre - Nombre a validar
 * @return array - ['valido' => bool, 'error' => string]
 */
function validar_nombre($nombre) {
    // Verificar que no esté vacío
    if (empty($nombre)) {
        return ['valido' => false, 'error' => 'El nombre es obligatorio'];
    }
    
    // Verificar longitud (entre 2 y 30 caracteres)
    $longitud = mb_strlen($nombre, 'UTF-8');
    if ($longitud < 2 || $longitud > 30) {
        return ['valido' => false, 'error' => 'El nombre debe tener entre 2 y 30 caracteres'];
    }
    
    // Verificar que solo contenga letras, espacios y acentos
    // preg_match: comprueba si el string cumple con el patrón
    if (!preg_match('/^[A-Za-záéíóúÁÉÍÓÚñÑ\s]+$/u', $nombre)) {
        return ['valido' => false, 'error' => 'El nombre solo puede contener letras y espacios'];
    }
    
    return ['valido' => true, 'error' => ''];
}

/**
 * Función para validar edad
 * Verifica que la edad sea un número válido en el rango permitido
 * 
 * @param mixed $edad - Edad a validar
 * @return array - ['valido' => bool, 'error' => string]
 */
function validar_edad($edad) {
    // Verificar que no esté vacío
    if (empty($edad) && $edad !== '0') {
        return ['valido' => false, 'error' => 'La edad es obligatoria'];
    }
    
    // Verificar que sea numérico
    if (!is_numeric($edad)) {
        return ['valido' => false, 'error' => 'La edad debe ser un número'];
    }
    
    // Convertir a entero
    $edad = intval($edad);
    
    // Verificar rango (18 a 100 años)
    if ($edad < 18 || $edad > 100) {
        return ['valido' => false, 'error' => 'La edad debe estar entre 18 y 100 años'];
    }
    
    return ['valido' => true, 'error' => ''];
}

/**
 * Función para validar campo select
 * Verifica que se haya seleccionado una opción válida
 * 
 * @param string $valor - Valor seleccionado
 * @param array $opciones_validas - Array con opciones válidas
 * @param string $nombre_campo - Nombre del campo para mensajes de error
 * @return array - ['valido' => bool, 'error' => string]
 */
function validar_select($valor, $opciones_validas, $nombre_campo) {
    // Verificar que no esté vacío
    if (empty($valor)) {
        return ['valido' => false, 'error' => "Debe seleccionar una opción en $nombre_campo"];
    }
    
    // Verificar que sea una opción válida
    // in_array: comprueba si un valor existe en un array
    if (!in_array($valor, $opciones_validas)) {
        return ['valido' => false, 'error' => "Opción no válida en $nombre_campo"];
    }
    
    return ['valido' => true, 'error' => ''];
}

/**
 * Función para validar número en un rango
 * Verifica que el valor sea numérico y esté dentro del rango permitido
 * 
 * @param mixed $valor - Valor a validar
 * @param float $min - Valor mínimo permitido
 * @param float $max - Valor máximo permitido
 * @param string $nombre_campo - Nombre del campo para mensajes de error
 * @return array - ['valido' => bool, 'error' => string]
 */
function validar_numero_rango($valor, $min, $max, $nombre_campo) {
    // Verificar que no esté vacío
    if (empty($valor) && $valor !== '0') {
        return ['valido' => false, 'error' => "El campo $nombre_campo es obligatorio"];
    }
    
    // Verificar que sea numérico
    if (!is_numeric($valor)) {
        return ['valido' => false, 'error' => "$nombre_campo debe ser un número"];
    }
    
    // Convertir a float para manejar decimales
    $valor = floatval($valor);
    
    // Verificar rango
    if ($valor < $min || $valor > $max) {
        return ['valido' => false, 'error' => "$nombre_campo debe estar entre $min y $max"];
    }
    
    return ['valido' => true, 'error' => ''];
}

/**
 * Función para validar grupo de radio buttons
 * Verifica que se haya seleccionado una opción
 * 
 * @param string $valor - Valor seleccionado
 * @param array $opciones_validas - Opciones válidas para el radio
 * @param string $nombre_campo - Nombre del campo para mensajes de error
 * @return array - ['valido' => bool, 'error' => string]
 */
function validar_radio($valor, $opciones_validas, $nombre_campo) {
    // Verificar que no esté vacío
    if (empty($valor)) {
        return ['valido' => false, 'error' => "Debe seleccionar una opción en $nombre_campo"];
    }
    
    // Verificar que sea una opción válida
    if (!in_array($valor, $opciones_validas)) {
        return ['valido' => false, 'error' => "Opción no válida en $nombre_campo"];
    }
    
    return ['valido' => true, 'error' => ''];
}

/**
 * Función para validar grupo de checkboxes
 * Verifica que se hayan seleccionado opciones válidas
 * 
 * @param array $valores - Array con valores seleccionados
 * @param array $opciones_validas - Opciones válidas para los checkboxes
 * @param string $nombre_campo - Nombre del campo para mensajes de error
 * @param bool $requerido - Si debe seleccionarse al menos una opción
 * @return array - ['valido' => bool, 'error' => string]
 */
function validar_checkboxes($valores, $opciones_validas, $nombre_campo, $requerido = false) {
    // Si no es requerido y está vacío, es válido
    if (!$requerido && empty($valores)) {
        return ['valido' => true, 'error' => ''];
    }
    
    // Si es requerido y está vacío, error
    if ($requerido && empty($valores)) {
        return ['valido' => false, 'error' => "Debe seleccionar al menos una opción en $nombre_campo"];
    }
    
    // Si no es array, convertir a array
    if (!is_array($valores)) {
        $valores = [$valores];
    }
    
    // Verificar que todas las opciones seleccionadas sean válidas
    foreach ($valores as $valor) {
        if (!in_array($valor, $opciones_validas)) {
            return ['valido' => false, 'error' => "Opción no válida en $nombre_campo"];
        }
    }
    
    return ['valido' => true, 'error' => ''];
}

// ============================================================================
// RECEPCIÓN Y SANITIZACIÓN DE DATOS
// ============================================================================

/**
 * Recibir y sanitizar datos del formulario
 * 
 * $_POST: Superglobal de PHP que contiene los datos enviados por POST
 * ?? '': Operador de fusión de null - devuelve '' si el valor no existe
 */

// Datos personales
$nombre = sanitizar_texto($_POST['nombre'] ?? '');
$edad = sanitizar_texto($_POST['edad'] ?? '');
$vivienda = sanitizar_texto($_POST['vivienda'] ?? '');

// Consumo de energía
$consumo_electrico = sanitizar_texto($_POST['consumo_electrico'] ?? '');
$energia_renovable = sanitizar_texto($_POST['energia_renovable'] ?? '');

// Hábitos de transporte
$transporte = sanitizar_texto($_POST['transporte'] ?? '');
$kilometraje = sanitizar_texto($_POST['kilometraje'] ?? '');

// Gestión de residuos
$reciclaje = $_POST['reciclaje'] ?? [];
$compostaje = sanitizar_texto($_POST['compostaje'] ?? '');

// Consumo de agua
$consumo_agua = sanitizar_texto($_POST['consumo_agua'] ?? '');
$ahorro_agua = $_POST['ahorro_agua'] ?? [];

// Hábitos de consumo
$dieta = sanitizar_texto($_POST['dieta'] ?? '');
$consumo_local = sanitizar_texto($_POST['consumo_local'] ?? '');
$compras_sostenibles = $_POST['compras_sostenibles'] ?? [];

// ============================================================================
// VALIDACIÓN DE DATOS
// ============================================================================

/**
 * Array para almacenar errores de validación
 * Permite recopilar todos los errores antes de mostrarlos
 */
$errores = [];

// Validar nombre
$validacion_nombre = validar_nombre($nombre);
if (!$validacion_nombre['valido']) {
    $errores[] = $validacion_nombre['error'];
}

// Validar edad
$validacion_edad = validar_edad($edad);
if (!$validacion_edad['valido']) {
    $errores[] = $validacion_edad['error'];
}

// Validar tipo de vivienda
$opciones_vivienda = ['apartamento', 'casa', 'casa_compartida', 'otro'];
$validacion_vivienda = validar_select($vivienda, $opciones_vivienda, 'tipo de vivienda');
if (!$validacion_vivienda['valido']) {
    $errores[] = $validacion_vivienda['error'];
}

// Validar consumo eléctrico (50-2000 kWh)
$validacion_consumo = validar_numero_rango($consumo_electrico, 50, 2000, 'consumo eléctrico');
if (!$validacion_consumo['valido']) {
    $errores[] = $validacion_consumo['error'];
}

// Validar energía renovable
$opciones_energia = ['si', 'no', 'parcial'];
$validacion_energia = validar_radio($energia_renovable, $opciones_energia, 'uso de energía renovable');
if (!$validacion_energia['valido']) {
    $errores[] = $validacion_energia['error'];
}

// Validar medio de transporte
$opciones_transporte = ['coche', 'moto', 'transporte_publico', 'bicicleta', 'caminar', 'coche_compartido'];
$validacion_transporte = validar_select($transporte, $opciones_transporte, 'medio de transporte');
if (!$validacion_transporte['valido']) {
    $errores[] = $validacion_transporte['error'];
}

// Validar kilometraje (0-1000 km)
$validacion_km = validar_numero_rango($kilometraje, 0, 1000, 'kilometraje');
if (!$validacion_km['valido']) {
    $errores[] = $validacion_km['error'];
}

// Validar reciclaje
$opciones_reciclaje = ['papel', 'plastico', 'vidrio', 'organico', 'metal', 'textil', 'electronico', 'ninguno'];
$validacion_reciclaje = validar_checkboxes($reciclaje, $opciones_reciclaje, 'prácticas de reciclaje', true);
if (!$validacion_reciclaje['valido']) {
    $errores[] = $validacion_reciclaje['error'];
}

// Validar compostaje
$opciones_compostaje = ['si', 'no'];
$validacion_compostaje = validar_radio($compostaje, $opciones_compostaje, 'práctica de compostaje');
if (!$validacion_compostaje['valido']) {
    $errores[] = $validacion_compostaje['error'];
}

// Validar consumo de agua (1000-50000 litros)
$validacion_agua = validar_numero_rango($consumo_agua, 1000, 50000, 'consumo de agua');
if (!$validacion_agua['valido']) {
    $errores[] = $validacion_agua['error'];
}

// Validar ahorro de agua (no requerido)
$opciones_ahorro = ['ducha', 'lavavajillas', 'lavadora', 'riego'];
$validacion_ahorro = validar_checkboxes($ahorro_agua, $opciones_ahorro, 'hábitos de ahorro de agua', false);
if (!$validacion_ahorro['valido']) {
    $errores[] = $validacion_ahorro['error'];
}

// Validar tipo de dieta
$opciones_dieta = ['omnivoro', 'vegetariano', 'vegano', 'pescetariano', 'flexitariano'];
$validacion_dieta = validar_select($dieta, $opciones_dieta, 'tipo de dieta');
if (!$validacion_dieta['valido']) {
    $errores[] = $validacion_dieta['error'];
}

// Validar consumo local (0-100%)
$validacion_local = validar_numero_rango($consumo_local, 0, 100, 'consumo local');
if (!$validacion_local['valido']) {
    $errores[] = $validacion_local['error'];
}

// Validar compras sostenibles (no requerido)
$opciones_compras = ['bolsas', 'envase', 'segunda', 'temporada', 'bajo'];
$validacion_compras = validar_checkboxes($compras_sostenibles, $opciones_compras, 'compras sostenibles', false);
if (!$validacion_compras['valido']) {
    $errores[] = $validacion_compras['error'];
}

// ============================================================================
// MANEJO DE ERRORES
// ============================================================================

/**
 * Si hay errores de validación, mostrarlos y detener ejecución
 */
if (!empty($errores)) {
    echo '<!DOCTYPE html>';
    echo '<html lang="es">';
    echo '<head>';
    echo '<meta charset="UTF-8">';
    echo '<meta name="viewport" content="width=device-width, initial-scale=1.0">';
    echo '<title>Error de Validación</title>';
    echo '<link rel="stylesheet" href="styles.css">';
    echo '</head>';
    echo '<body>';
    echo '<div class="container">';
    echo '<header class="header">';
    echo '<h1>Error de Validación</h1>';
    echo '</header>';
    echo '<main class="main-content">';
    echo '<div class="error-container show">';
    echo '<h3>Se encontraron los siguientes errores:</h3>';
    echo '<ul>';
    foreach ($errores as $error) {
        echo '<li>' . htmlspecialchars($error, ENT_QUOTES, 'UTF-8') . '</li>';
    }
    echo '</ul>';
    echo '<a href="javascript:history.back()" class="btn btn-primary">Volver al formulario</a>';
    echo '</div>';
    echo '</main>';
    echo '</div>';
    echo '</body>';
    echo '</html>';
    exit; // Detener ejecución del script
}

// ============================================================================
// CÁLCULO DEL NIVEL DE SOSTENIBILIDAD
// ============================================================================

/**
 * Función para calcular el nivel de sostenibilidad
 * Basado en las respuestas del usuario, asigna puntos a cada aspecto
 * 
 * @return array - ['puntuacion' => int, 'nivel' => string, 'detalles' => array]
 */
function calcular_sostenibilidad() {
    // Acceder a variables globales
    global $consumo_electrico, $energia_renovable, $transporte, $kilometraje;
    global $reciclaje, $compostaje, $consumo_agua, $ahorro_agua;
    global $dieta, $consumo_local, $compras_sostenibles;
    
    $puntuacion = 0;
    $puntuacion_maxima = 100;
    $detalles = []; // Array para guardar detalles de cada categoría
    
    // ========================================
    // 1. CONSUMO DE ENERGÍA (máximo 25 puntos)
    // ========================================
    $puntos_energia = 0;
    
    // Consumo eléctrico mensual
    $consumo = floatval($consumo_electrico);
    if ($consumo <= 100) {
        $puntos_energia += 20; // Consumo muy bajo
        $detalles['energia_consumo'] = 'Excelente - Consumo muy bajo';
    } elseif ($consumo <= 200) {
        $puntos_energia += 15; // Consumo bajo
        $detalles['energia_consumo'] = 'Muy bueno - Consumo bajo';
    } elseif ($consumo <= 400) {
        $puntos_energia += 10; // Consumo medio
        $detalles['energia_consumo'] = 'Aceptable - Consumo medio';
    } elseif ($consumo <= 600) {
        $puntos_energia += 5; // Consumo alto
        $detalles['energia_consumo'] = 'Mejorable - Consumo alto';
    } else {
        $detalles['energia_consumo'] = 'Debe mejorar - Consumo muy alto';
    }
    
    // Uso de energía renovable
    if ($energia_renovable === 'si') {
        $puntos_energia += 5;
        $detalles['energia_renovable'] = 'Usa energía 100% renovable';
    } elseif ($energia_renovable === 'parcial') {
        $puntos_energia += 2.5;
        $detalles['energia_renovable'] = 'Usa energía parcialmente renovable';
    } else {
        $detalles['energia_renovable'] = 'No usa energía renovable';
    }
    
    $puntuacion += $puntos_energia;
    $detalles['puntos_energia'] = round($puntos_energia, 1);
    
    // ========================================
    // 2. TRANSPORTE (máximo 20 puntos)
    // ========================================
    $puntos_transporte = 0;
    
    // Medio de transporte principal
    switch ($transporte) {
        case 'caminar':
        case 'bicicleta':
            $puntos_transporte += 15;
            $detalles['transporte_tipo'] = 'Excelente - Transporte sin emisiones';
            break;
        case 'transporte_publico':
            $puntos_transporte += 10;
            $detalles['transporte_tipo'] = 'Muy bueno - Transporte público';
            break;
        case 'coche_compartido':
            $puntos_transporte += 5;
            $detalles['transporte_tipo'] = 'Aceptable - Coche compartido';
            break;
        case 'moto':
            $puntos_transporte += 2;
            $detalles['transporte_tipo'] = 'Mejorable - Moto';
            break;
        default:
            $detalles['transporte_tipo'] = 'Debe mejorar - Coche privado';
    }
    
    // Kilometraje semanal
    $km = floatval($kilometraje);
    if ($km <= 50) {
        $puntos_transporte += 5;
        $detalles['transporte_km'] = 'Excelente - Bajo kilometraje';
    } elseif ($km <= 100) {
        $puntos_transporte += 2.5;
        $detalles['transporte_km'] = 'Aceptable - Kilometraje moderado';
    } else {
        $detalles['transporte_km'] = 'Mejorable - Alto kilometraje';
    }
    
    $puntuacion += $puntos_transporte;
    $detalles['puntos_transporte'] = round($puntos_transporte, 1);
    
    // ========================================
    // 3. GESTIÓN DE RESIDUOS (máximo 20 puntos)
    // ========================================
    $puntos_residuos = 0;
    
    // Prácticas de reciclaje
    if (!in_array('ninguno', $reciclaje)) {
        $num_reciclaje = count($reciclaje);
        $puntos_residuos += min($num_reciclaje * 2, 12); // Máximo 12 puntos (6 tipos × 2)
        $detalles['reciclaje'] = "Recicla $num_reciclaje tipos de materiales";
    } else {
        $detalles['reciclaje'] = 'No practica el reciclaje';
    }
    
    // Compostaje
    if ($compostaje === 'si') {
        $puntos_residuos += 8;
        $detalles['compostaje'] = 'Practica el compostaje';
    } else {
        $detalles['compostaje'] = 'No practica el compostaje';
    }
    
    $puntuacion += $puntos_residuos;
    $detalles['puntos_residuos'] = round($puntos_residuos, 1);
    
    // ========================================
    // 4. CONSUMO DE AGUA (máximo 15 puntos)
    // ========================================
    $puntos_agua = 0;
    
    // Consumo mensual de agua
    $agua = floatval($consumo_agua);
    if ($agua <= 5000) {
        $puntos_agua += 10;
        $detalles['agua_consumo'] = 'Excelente - Consumo muy bajo';
    } elseif ($agua <= 10000) {
        $puntos_agua += 7;
        $detalles['agua_consumo'] = 'Muy bueno - Consumo bajo';
    } elseif ($agua <= 15000) {
        $puntos_agua += 4;
        $detalles['agua_consumo'] = 'Aceptable - Consumo medio';
    } elseif ($agua <= 20000) {
        $puntos_agua += 2;
        $detalles['agua_consumo'] = 'Mejorable - Consumo alto';
    } else {
        $detalles['agua_consumo'] = 'Debe mejorar - Consumo muy alto';
    }
    
    // Hábitos de ahorro de agua
    $num_ahorro = count($ahorro_agua);
    $puntos_agua += min($num_ahorro * 1.25, 5); // Máximo 5 puntos (4 hábitos × 1.25)
    $detalles['agua_ahorro'] = "Practica $num_ahorro hábitos de ahorro";
    
    $puntuacion += $puntos_agua;
    $detalles['puntos_agua'] = round($puntos_agua, 1);
    
    // ========================================
    // 5. HÁBITOS DE CONSUMO (máximo 20 puntos)
    // ========================================
    $puntos_consumo = 0;
    
    // Tipo de dieta
    switch ($dieta) {
        case 'vegano':
            $puntos_consumo += 10;
            $detalles['dieta'] = 'Excelente - Dieta vegana';
            break;
        case 'vegetariano':
            $puntos_consumo += 7;
            $detalles['dieta'] = 'Muy bueno - Dieta vegetariana';
            break;
        case 'pescetariano':
            $puntos_consumo += 5;
            $detalles['dieta'] = 'Bueno - Dieta pescetariana';
            break;
        case 'flexitariano':
            $puntos_consumo += 3;
            $detalles['dieta'] = 'Aceptable - Dieta flexitariana';
            break;
        default:
            $detalles['dieta'] = 'Mejorable - Dieta omnívora';
    }
    
    // Consumo de productos locales
    $local = floatval($consumo_local);
    if ($local >= 75) {
        $puntos_consumo += 5;
        $detalles['consumo_local'] = 'Excelente - Alto consumo local';
    } elseif ($local >= 50) {
        $puntos_consumo += 3;
        $detalles['consumo_local'] = 'Muy bueno - Buen consumo local';
    } elseif ($local >= 25) {
        $puntos_consumo += 1;
        $detalles['consumo_local'] = 'Aceptable - Consumo local moderado';
    } else {
        $detalles['consumo_local'] = 'Mejorable - Bajo consumo local';
    }
    
    // Compras sostenibles
    $num_compras = count($compras_sostenibles);
    $puntos_consumo += min($num_compras, 5); // Máximo 5 puntos
    $detalles['compras_sostenibles'] = "Practica $num_compras hábitos de compra sostenible";
    
    $puntuacion += $puntos_consumo;
    $detalles['puntos_consumo'] = round($puntos_consumo, 1);
    
    // ========================================
    // DETERMINAR NIVEL DE SOSTENIBILIDAD
    // ========================================
    $puntuacion = round($puntuacion, 1);
    
    if ($puntuacion >= 80) {
        $nivel = 'Excelente';
        $clase_css = 'resultado-excelente';
        $emoji = '🌟';
    } elseif ($puntuacion >= 60) {
        $nivel = 'Muy bueno';
        $clase_css = 'resultado-muy-bueno';
        $emoji = '😊';
    } elseif ($puntuacion >= 40) {
        $nivel = 'Bueno';
        $clase_css = 'resultado-bueno';
        $emoji = '👍';
    } elseif ($puntuacion >= 20) {
        $nivel = 'Regular';
        $clase_css = 'resultado-regular';
        $emoji = '🤔';
    } else {
        $nivel = 'Necesita mejorar';
        $clase_css = 'resultado-mejorar';
        $emoji = '📈';
    }
    
    return [
        'puntuacion' => $puntuacion,
        'nivel' => $nivel,
        'clase_css' => $clase_css,
        'emoji' => $emoji,
        'puntuacion_maxima' => $puntuacion_maxima,
        'detalles' => $detalles
    ];
}

/**
 * Función para generar recomendaciones personalizadas
 * 
 * @param string $nivel - Nivel de sostenibilidad alcanzado
 * @param array $detalles - Detalles de cada categoría
 * @return string - HTML con recomendaciones
 */
function generar_recomendaciones($nivel, $detalles) {
    global $consumo_electrico, $transporte, $reciclaje, $consumo_agua, $dieta;
    
    $recomendaciones = '<ul class="recomendaciones-lista">';
    
    // Recomendaciones según nivel general
    switch ($nivel) {
        case 'Excelente':
            $recomendaciones .= '<li><strong>¡Felicidades!</strong> Tu estilo de vida es un ejemplo de sostenibilidad.</li>';
            $recomendaciones .= '<li>Considera <strong>compartir tus prácticas</strong> con amigos y familiares para inspirar a otros.</li>';
            $recomendaciones .= '<li>Participa en <strong>iniciativas comunitarias</strong> de sostenibilidad.</li>';
            break;
            
        case 'Muy bueno':
            $recomendaciones .= '<li>Tienes <strong>hábitos muy sostenibles</strong>. Con pequeños ajustes puedes alcanzar un nivel excelente.</li>';
            break;
            
        case 'Bueno':
            $recomendaciones .= '<li>Estás en el <strong>camino correcto</strong> hacia un estilo de vida más sostenible.</li>';
            break;
            
        case 'Regular':
            $recomendaciones .= '<li>Hay <strong>margen de mejora</strong> en tus hábitos de sostenibilidad.</li>';
            break;
            
        case 'Necesita mejorar':
            $recomendaciones .= '<li>Es hora de hacer <strong>cambios importantes</strong> en tu estilo de vida.</li>';
            $recomendaciones .= '<li>Empieza con <strong>cambios pequeños pero consistentes</strong>.</li>';
            break;
    }
    
    // Recomendaciones específicas basadas en los datos
    
    // Consumo de energía
    if (floatval($consumo_electrico) > 400) {
        $recomendaciones .= '<li>💡 Tu consumo eléctrico es alto. <strong>Desconecta aparatos</strong> que no uses y considera cambiar a <strong>bombillas LED</strong>.</li>';
    }
    
    // Transporte
    if ($transporte === 'coche' || $transporte === 'moto') {
        $recomendaciones .= '<li>🚲 Intenta usar más el <strong>transporte público, bicicleta o caminar</strong> para trayectos cortos.</li>';
    }
    
    // Reciclaje
    if (in_array('ninguno', $reciclaje) || count($reciclaje) < 3) {
        $recomendaciones .= '<li>♻️ Aumenta tus <strong>prácticas de reciclaje</strong>. Empieza separando al menos papel, plástico y vidrio.</li>';
    }
    
    // Consumo de agua
    if (floatval($consumo_agua) > 15000) {
        $recomendaciones .= '<li>💧 Tu consumo de agua es alto. <strong>Reduce el tiempo de ducha</strong> y considera instalar dispositivos ahorradores.</li>';
    }
    
    // Dieta
    if ($dieta === 'omnivoro') {
        $recomendaciones .= '<li>🥗 Considera <strong>reducir el consumo de carne</strong> algunos días a la semana (dieta flexitariana).</li>';
    }
    
    $recomendaciones .= '</ul>';
    
    return $recomendaciones;
}

// ============================================================================
// CALCULAR SOSTENIBILIDAD
// ============================================================================

$resultado = calcular_sostenibilidad();

// ============================================================================
// GENERAR PÁGINA DE RESULTADOS
// ============================================================================
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Resultados - Evaluación de Sostenibilidad</title>
    <link rel="stylesheet" href="styles.css">
    <style>
        /* ESTILOS ESPECÍFICOS PARA LA PÁGINA DE RESULTADOS */
        
        .resultados-container {
            background-color: white;
            padding: var(--spacing-xl);
        }
        
        .resultados-header {
            text-align: center;
            margin-bottom: var(--spacing-xl);
            padding-bottom: var(--spacing-lg);
            border-bottom: 2px solid var(--primary-color);
        }
        
        .resultados-header h2 {
            color: var(--primary-color);
            font-size: 2rem;
            margin-bottom: var(--spacing-md);
        }
        
        .saludo {
            font-size: 1.25rem;
            color: var(--text-color);
            margin-bottom: var(--spacing-sm);
        }
        
        .resultados-principal {
            text-align: center;
            background: linear-gradient(135deg, rgba(39, 174, 96, 0.1), rgba(46, 204, 113, 0.1));
            padding: var(--spacing-xl);
            border-radius: var(--border-radius);
            margin-bottom: var(--spacing-xl);
        }
        
        .puntuacion-display {
            font-size: 5rem;
            font-weight: bold;
            margin: var(--spacing-md) 0;
        }
        
        .puntuacion-numero {
            display: inline-block;
        }
        
        .puntuacion-max {
            font-size: 2.5rem;
            opacity: 0.7;
        }
        
        .nivel-display {
            font-size: 2rem;
            font-weight: 600;
            margin-top: var(--spacing-lg);
        }
        
        .nivel-emoji {
            font-size: 3rem;
            display: block;
            margin-bottom: var(--spacing-sm);
        }
        
        /* Colores según nivel */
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
        
        .detalles-seccion {
            margin-bottom: var(--spacing-xl);
        }
        
        .detalles-seccion h3 {
            color: var(--primary-color);
            margin-bottom: var(--spacing-md);
            padding-bottom: var(--spacing-sm);
            border-bottom: 2px solid var(--primary-color);
        }
        
        .categoria {
            background-color: rgba(236, 240, 241, 0.5);
            padding: var(--spacing-md);
            margin-bottom: var(--spacing-md);
            border-radius: var(--border-radius-sm);
            border-left: 4px solid var(--primary-color);
        }
        
        .categoria h4 {
            color: var(--text-color);
            margin-bottom: var(--spacing-sm);
            font-size: 1.1rem;
        }
        
        .categoria-info {
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: var(--spacing-sm);
        }
        
        .categoria-puntos {
            font-weight: bold;
            color: var(--primary-color);
            font-size: 1.25rem;
        }
        
        .recomendaciones-seccion {
            background-color: rgba(39, 174, 96, 0.1);
            padding: var(--spacing-lg);
            border-radius: var(--border-radius);
            margin-bottom: var(--spacing-xl);
        }
        
        .recomendaciones-seccion h3 {
            color: var(--primary-color);
            margin-bottom: var(--spacing-md);
        }
        
        .recomendaciones-lista {
            list-style: none;
            padding-left: 0;
        }
        
        .recomendaciones-lista li {
            padding: var(--spacing-sm) 0;
            padding-left: var(--spacing-xl);
            position: relative;
        }
        
        .recomendaciones-lista li:before {
            content: "✓";
            position: absolute;
            left: 0;
            color: var(--primary-color);
            font-weight: bold;
            font-size: 1.25rem;
        }
        
        .acciones {
            display: flex;
            gap: var(--spacing-md);
            justify-content: center;
            margin-top: var(--spacing-xl);
        }
        
        @media (max-width: 768px) {
            .puntuacion-display {
                font-size: 3rem;
            }
            
            .nivel-display {
                font-size: 1.5rem;
            }
            
            .acciones {
                flex-direction: column;
            }
            
            .btn {
                width: 100%;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- CABECERA -->
        <header class="header">
            <h1>Evaluación de Sostenibilidad Personal</h1>
            <p class="subtitle">Resultados de tu evaluación</p>
        </header>

        <!-- CONTENIDO PRINCIPAL -->
        <main class="main-content">
            <div class="resultados-container">
                <!-- ENCABEZADO DE RESULTADOS -->
                <div class="resultados-header">
                    <p class="saludo">Hola, <strong><?php echo htmlspecialchars($nombre, ENT_QUOTES, 'UTF-8'); ?></strong></p>
                    <h2>Tu Nivel de Sostenibilidad</h2>
                </div>

                <!-- PUNTUACIÓN PRINCIPAL -->
                <div class="resultados-principal">
                    <div class="puntuacion-display <?php echo $resultado['clase_css']; ?>">
                        <span class="puntuacion-numero"><?php echo $resultado['puntuacion']; ?></span>
                        <span class="puntuacion-max">/ <?php echo $resultado['puntuacion_maxima']; ?></span>
                    </div>
                    <div class="nivel-display <?php echo $resultado['clase_css']; ?>">
                        <span class="nivel-emoji"><?php echo $resultado['emoji']; ?></span>
                        <?php echo htmlspecialchars($resultado['nivel'], ENT_QUOTES, 'UTF-8'); ?>
                    </div>
                </div>

                <!-- DETALLES POR CATEGORÍA -->
                <div class="detalles-seccion">
                    <h3>Desglose por Categorías</h3>
                    
                    <!-- Energía -->
                    <div class="categoria">
                        <h4>⚡ Consumo de Energía</h4>
                        <div class="categoria-info">
                            <div>
                                <p><?php echo $resultado['detalles']['energia_consumo']; ?></p>
                                <p><small><?php echo $resultado['detalles']['energia_renovable']; ?></small></p>
                            </div>
                            <div class="categoria-puntos"><?php echo $resultado['detalles']['puntos_energia']; ?> pts</div>
                        </div>
                    </div>
                    
                    <!-- Transporte -->
                    <div class="categoria">
                        <h4>🚗 Transporte</h4>
                        <div class="categoria-info">
                            <div>
                                <p><?php echo $resultado['detalles']['transporte_tipo']; ?></p>
                                <p><small><?php echo $resultado['detalles']['transporte_km']; ?></small></p>
                            </div>
                            <div class="categoria-puntos"><?php echo $resultado['detalles']['puntos_transporte']; ?> pts</div>
                        </div>
                    </div>
                    
                    <!-- Gestión de Residuos -->
                    <div class="categoria">
                        <h4>♻️ Gestión de Residuos</h4>
                        <div class="categoria-info">
                            <div>
                                <p><?php echo $resultado['detalles']['reciclaje']; ?></p>
                                <p><small><?php echo $resultado['detalles']['compostaje']; ?></small></p>
                            </div>
                            <div class="categoria-puntos"><?php echo $resultado['detalles']['puntos_residuos']; ?> pts</div>
                        </div>
                    </div>
                    
                    <!-- Consumo de Agua -->
                    <div class="categoria">
                        <h4>💧 Consumo de Agua</h4>
                        <div class="categoria-info">
                            <div>
                                <p><?php echo $resultado['detalles']['agua_consumo']; ?></p>
                                <p><small><?php echo $resultado['detalles']['agua_ahorro']; ?></small></p>
                            </div>
                            <div class="categoria-puntos"><?php echo $resultado['detalles']['puntos_agua']; ?> pts</div>
                        </div>
                    </div>
                    
                    <!-- Hábitos de Consumo -->
                    <div class="categoria">
                        <h4>🛒 Hábitos de Consumo</h4>
                        <div class="categoria-info">
                            <div>
                                <p><?php echo $resultado['detalles']['dieta']; ?></p>
                                <p><small><?php echo $resultado['detalles']['consumo_local']; ?></small></p>
                                <p><small><?php echo $resultado['detalles']['compras_sostenibles']; ?></small></p>
                            </div>
                            <div class="categoria-puntos"><?php echo $resultado['detalles']['puntos_consumo']; ?> pts</div>
                        </div>
                    </div>
                </div>

                <!-- RECOMENDACIONES PERSONALIZADAS -->
                <div class="recomendaciones-seccion">
                    <h3>📋 Recomendaciones Personalizadas</h3>
                    <?php echo generar_recomendaciones($resultado['nivel'], $resultado['detalles']); ?>
                </div>

                <!-- ACCIONES -->
                <div class="acciones">
                    <a href="index.html" class="btn btn-primary">
                        <span class="btn-icon">🔄</span>
                        Nueva Evaluación
                    </a>
                    <button type="button" class="btn btn-secondary" onclick="window.print()">
                        <span class="btn-icon">🖨️</span>
                        Imprimir Resultados
                    </button>
                </div>
            </div>
        </main>

        <!-- PIE DE PÁGINA -->
        <footer class="footer">
            <p>Evaluación de Sostenibilidad Personal - Conoce tu huella ecológica y mejora día a día</p>
        </footer>
    </div>
</body>
</html>