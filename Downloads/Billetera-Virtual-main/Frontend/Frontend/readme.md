# 📱 Billetera Virtual - Frontend Client

Interfaz de usuario responsiva y reactiva para el sistema de Billetera Virtual. Construido con HTML5, CSS3 puro y Vanilla JavaScript, implementando patrones modernos de consumo de APIs y gestión de estado en cliente.

---

## 🎨 Arquitectura y Diseño

El frontend está diseñado bajo un enfoque **Modular y Orientado a Componentes** sin depender de frameworks pesados, priorizando el rendimiento y la mantenibilidad.

- **Arquitectura Basada en Vistas:** Navegación Single Page Application (SPA) simulada mediante paneles ocultos/visibles, minimizando la carga al servidor.
- **Gestión de Estado Ligera:** Uso de `localStorage` para persistir el JWT y datos del usuario, garantizando sesiones persistentes y protección de rutas en el cliente.
- **CSS Orientado a Objetos (OOCSS):** Separación de estilos globales, sanitizadores y componentes específicos para evitar colisiones y facilitar la escalabilidad.

---

## 🛡️ Características Técnicas y Seguridad

- **Protección de Rutas en Cliente:** Las vistas privadas validan la existencia del token JWT antes de renderizarse; redirigen a `login.html` si la sesión es inválida o inexistente.
- **Inyección de Dependencias en Fetch:** Todas las peticiones al backend inyectan dinámicamente el header `Authorization: Bearer <token>`.
- **Validación de Formularios Dual:** Validación nativa de HTML5 (`required`, `type="email"`) combinada con validación lógica en JavaScript antes de disparar los endpoints.
- **Prevención de CSRF:** Implementación estricta de la política CORS coordinada con el backend (Origen `127.0.0.1:5500`).
- **Feedback de Usuario Asíncrono:** Manejo de promesas con `async/await` y bloqueos de UI durante peticiones para evitar doble submit.

---

## 📂 Estructura de Directorios

```text
frontend/
├── css/
│   ├── sanitizador.css       # Reset CSS y normalizaciones
│   ├── global.css            # Variables CSS, tipografías, layout raíz
│   ├── login.css             # Estilos del formulario de autenticación
│   ├── register.css          # Estilos del formulario de registro
│   ├── pagina-principal.css  # Layout de navegación por pestañas (Tabs)
│   ├── billetera.css         # Componente de transacciones
│   ├── historial.css         # Tabla de historial financiero
│   ├── cuenta.css            # Perfil y configuración de usuario
│   └── panel-administrador.css # Dashboard exclusivo de admins
├── html/
│   ├── login.html            # Punto de entrada de autenticación
│   ├── register.html         # Registro de nuevos usuarios
│   ├── pagina-principal.html # Dashboard principal de alumnos
│   └── panel-administrador.html # Dashboard de administración
├── js/
│   └── register.js           # Lógica de ocultamiento de campo "Alias" dinámico
└── img/
    └── ejemplo.jpg           # Avatar por defecto
```

---

## ⚙️ Requisitos y Ejecución

Este frontend está diseñado para ser servido mediante un servidor local estático (ej. **Live Server** en VS Code) debido a las políticas CORS implementadas en el backend.

1. **Requisito:** Tener el backend corriendo en `http://localhost:3000`.
2. **Configuración de Origen:** Asegúrate de que Live Server inicie en `http://127.0.0.1:5500` (Puerto por defecto de la extensión de VS Code).
3. **Ejecución:**
   - Abrir `html/login.html` con Live Server.
   - La aplicación intentará conectarse automáticamente a la API.

---

## 🖥️ Funcionalidades Principales

### Alumnos (Usuarios estándar)
- **Transferir:** Formulario validado para enviar fondos a otros usuarios mediante Alias o Email. Muestra saldo en tiempo real.
- **Historial:** Tabla dinámica que consulta el endpoint protegido. Diferencia visualmente con colores (Rojo = Envío, Verde = Recepción).
- **Cuenta:** 
  - Toggle de **Modo Oscuro** (Añade clase CSS global al body).
  - Gestión de sesión (Cerrar Sesión destruye el JWT local).
  - Cambio de cuenta (Switch de perfiles).

### Administradores
- **Vista Exclusiva (RBAC):** El login redirige a `panel-administrador.html` si el rol del token es `admin`.
- **Listado de Usuarios:** Visualiza el estado de todas las cuentas y saldos.
- **Historial Global:** Tabla maestra de todas las transacciones del sistema.

---

## 🧩 Extensibilidad

El diseño modular permite escalar fácilmente:
- Migración a frameworks modernos (React/Vue) mapeando los fetch actuales a hooks/stores.
- Implementación de WebSockets para actualización de saldo en tiempo real sin refresco.