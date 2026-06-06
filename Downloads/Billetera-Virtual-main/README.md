# 💰 Billetera Virtual - Secure FinTech API

API backend robusta y segura para la gestión de una billetera virtual, diseñada con **Clean Architecture** y principios **SOLID**. Implementa mecanismos de seguridad financiera críticos como control de concurrencia (Pessimistic Locking) para prevenir condiciones de carrera (Race Conditions) en transacciones monetarias simultáneas.

---

## 🏛️ Arquitectura y Filosofía de Diseño

El sistema está construido siguiendo los preceptos de **Clean Architecture** (Arquitectura Limpia) y la **Arquitectura Hexagonal** (Ports & Adapters), garantizando:

- **Independencia del Framework:** La lógica de negocio central no depende de Express, MySQL o librerías de terceros.
- **Testabilidad Extrema:** Al separar la lógica en Casos de Uso y desacoplar mediante puertos (Interfaces), se pueden mockear fácilmente las dependencias para tests unitarios puros.
- **Mantenibilidad y Escalabilidad:** Cumplimiento estricto del Principio de Responsabilidad Única (SRP).

### Estructura de Capas

1. **Capa de Dominio (`/domain`):** Entidades puras (ej: `User`) y puertos (Interfaces) que definen contratos. No tienen dependencias externas.
2. **Capa de Aplicación (`/application`):** Casos de Uenso (`AuthUseCase`, `WalletUseCase`). Orquestan la lógica de negocio invocando a los puertos.
3. **Capa de Infraestructura (`/infrastructure`):** Adaptadores concretos (MySQL, JWT, Bcrypt) que implementan los puertos del dominio.
4. **Capa de Presentación (`/presentation`):** Controladores y Rutas de Express. Traducen HTTP hacia los Casos de Uso y viceversa.

---

## 🛡️ Características de Seguridad y Rendimiento

- **Control de Concurrencia (Pessimistic Locking):** Uso de `SELECT ... FOR UPDATE` dentro de transacciones manuales de MySQL para bloquear filas durante una transferencia, previniendo dobles gastos (Race Conditions).
- **RBAC (Role-Based Access Control):** Middleware de autorización que protege endpoints administrativos validando roles en el JWT.
- **Hashing Seguro:** Contraseñas protegidas con `bcrypt` y salt rounds.
- **Protección JWT:** Endpoints autenticados mediante JSON Web Tokens con expiración.
- **Rate Limiting:** Limitación de peticiones para mitigar ataques de fuerza bruta en login y abuso del sistema de transferencias.
- **Validación Estricta:** Inputs sanitizados y validados en la capa de aplicación antes de procesar la lógica de negocio.

---

## ⚙️ Requisitos Previos

- Node.js v18+
- MySQL Server 8.0+
- npm o yarn

---

## 🚀 Guía de Instalación y Ejecución

1. **Clonar el repositorio:**
   ```bash
   git clone <url-del-repo>
   cd backend
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno:**  
   Renombrar el archivo `.env.example` a `.env` y configurar las credenciales de MySQL y el secreto JWT.
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASS=tu_password
   DB_NAME=billetera_virtual
   JWT_SECRET=un_secreto_muy_dificil_de_adivinar
   CORS_ORIGIN=http://127.0.0.1:5500
   ```

4. **Inicializar la Base de Datos:**  
   Ejecutar el script SQL proporcionado para crear la base de datos y las tablas.
   ```bash
   mysql -u root -p < schema.sql
   ```

5. **Iniciar el servidor:**
   ```bash
   node server.js
   ```
   El servidor estará disponible en `http://localhost:3000`.

---

## 🧪 Test de Concurrencia (Stress Test)

El repositorio incluye un script de prueba (`test-concurrencia.js`) diseñado para demostrar la efectividad del Pessimistic Locking ante operaciones simultáneas.

**Escenario:** Un usuario con saldo limitado intenta realizar múltiples transferencias en paralelo. Sin bloqueo adequado, el saldo quedaría en negativo. Con nuestra arquitectura, la base de datos encola las transacciones de forma segura.

**Ejecución del test:**
1. Obtén un token JWT válido haciendo login vía Postman/cURL.
2. Pega el token en la variable `jwtToken` del archivo `test-concurrencia.js`.
3. Ejecuta el test:
   ```bash
   node test-concurrencia.js
   ```
4. **Resultado esperado:** Solo las transferencias que el saldo pueda cubrir serán committeadas (Atomicidad garantizada). Las restantes recibirán un error 400 (Saldo insuficiente).

---

## 📡 Documentación de la API

### Autenticación (`/api/auth`)
- `POST /register`: Registra un usuario y le asigna un saldo inicial de 1000 créditos.
- `POST /login`: Autentica credenciales y devuelve un JWT.

### Billetera (`/api/billetera`) - *Requiere JWT*
- `GET /saldo`: Consulta el saldo actual del usuario autenticado.
- `GET /historial`: Obtiene el historial de transferencias propias (enviadas y recibidas).
- `POST /transferir`: Transfiere fondos a otro usuario. Límite: 1 request/segundo.

### Administración (`/api/admin`) - *Requiere JWT + Rol Admin*
- `GET /usuarios`: Lista todos los usuarios del sistema.
- `POST /topup`: Recarga el saldo de un usuario específico.
- `GET /historial-general`: Muestra el log de todas las transferencias del sistema.

---

## 📜 Licencia

MIT License. Proyecto de uso educativo y demostración de arquitectura empresarial.