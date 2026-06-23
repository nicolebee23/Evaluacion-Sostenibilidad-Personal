# 🌿 Evaluación de Sostenibilidad Personal & Sistema de Privacidad (RGPD)

Aplicación web Full Stack interactiva diseñada para calcular la huella ecológica y el nivel de sostenibilidad de los usuarios mediante un cuestionario dinámico. El proyecto destaca por la implementación estricta de normativas de privacidad del usuario (**RGPD/GDPR**) y una arquitectura de persistencia híbrida.

---

## 🛠️ Stack Tecnológico

* **Frontend:** HTML5 semántico y CSS3 nativo (Gestión avanzada de variables CSS, layouts flexibles y diseño 100% responsivo).
* **Lógica del Cliente (JS Vanilla):** * Sistema modular de validación en tiempo real y cálculo de scoring adaptativo.
  * Gestión asíncrona y ciclo de vida de almacenamiento local.
* **Backend:** PHP 8 (Procesamiento de datos por método POST, sanitización avanzada de inputs contra inyecciones de código y motor de renderizado dinámico para recomendaciones en servidor).

---

## 🔒 Características de Ingeniería Clave

### 1. Gestión de Privacidad Avanzada (RGPD/GDPR)
* **Control de Consentimiento Integrado (`consentimiento-cookies.js`):** Bloqueo estricto de scripts de rastreo hasta la aceptación explícita del usuario mediante un banner interactivo.
* **Persistencia Híbrida del Web Storage (`gestion-datos.js`):**
  * **Cookies:** Almacenamiento temporal de datos de identificación (Nombre/Edad) con expiración controlada a 7 días.
  * **LocalStorage:** Persistencia indefinida para variables estables del perfil de sostenibilidad (tipo de vivienda, hábitos dietéticos).
  * **SessionStorage:** Datos volátiles ligados estrictamente a la sesión activa (kilometraje, consumo de suministros en el ciclo actual).
* **Flujo de Revocación Completo:** Menú de configuración accesible que permite al usuario inspeccionar los datos almacenados en su sandbox local, cambiar decisiones o aplicar un borrado destructivo completo en un solo clic.

### 2. Robustez y Validación en Doble Capa
* **Cliente (`validacion.js`):** Comprobación en tiempo real de tipos de datos, rangos numéricos y estados con feedback visual inmediato (cambios de estado CSS para éxito/error).
* **Servidor (`procesar.php`):** Segunda barrera de seguridad que intercepta, sanitiza y valida las entradas antes de procesar el algoritmo de puntuación, blindando la aplicación ante manipulaciones del inspector del navegador.

---

## ⚙️ Instalación Local

1. Descarga o clona este repositorio en el directorio `htdocs` de tu servidor local (XAMPP).
2. Asegura que el servicio de **Apache** esté activo en el Panel de Control de XAMPP.
3. Accede al proyecto a través de tu navegador favorito en la dirección:
   ```text
   http://localhost/nombre-de-tu-carpeta/
