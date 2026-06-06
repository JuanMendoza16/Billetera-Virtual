# 💰 Billetera Virtual - Secure FinTech API

API backend de alta robustez para la gestión de una billetera virtual, diseñada bajo los preceptos de **Clean Architecture** y principios **SOLID**. Implementa mecanismos de seguridad financiera críticos como control de concurrencia (Pessimistic Locking) para prevenir condiciones de carrera (Race Conditions) en transacciones monetarias simultáneas.

---

## 🏛️ Arquitectura y Filosofía de Diseño

El sistema está construido siguiendo **Clean Architecture** y el patrón **Ports & Adapters** (Hexagonal), garantizando:

- **Independencia del Framework:** La lógica de negocio no depende de Express, MySQL o librerías de terceros.
- **Testabilidad Extrema:** La separación en Casos de Uso y el desacoplamiento mediante puertos (Interfaces) permiten mockear dependencias fácilmente para tests unitarios puros.
- **Mantenibilidad:** Cumplimiento estricto del Principio de Responsabilidad Única (SRP) y Principio de Inversión de Dependencias (DIP).

### Estructura de Capas

1. **Capa de Dominio (`/domain`):** Entidades puras y puertos (Interfaces) que definen contratos. Cero dependencias externas.
2. **Capa de Aplicación (`/application`):** Casos de Uso. Orquestan la lógica de negocio invocando a los puertos de dominio.
3. **Capa de Infraestructura (`/infrastructure`):** Adaptadores concretos (MySQL, JWT, Bcrypt) que implementan los puertos.
4. **Capa de Presentación (`/presentation`):** Controladores, Rutas y Middlewares de Express. Traducen HTTP hacia los Casos de Uso.

---

## 🛡️ Características Técnicas y de Seguridad

- **Control de Concurrencia (Pessimistic Locking):** Uso de `SELECT ... FOR UPDATE` dentro de transacciones manuales de MySQL para bloquear filas durante una transferencia, previniendo double-spending.
- **RBAC (Role-Based Access Control):** Middleware de autorización que protege endpoints administrativos validando roles embebidos en el JWT.
- **Hashing Seguro:** Contraseñas protegidas con `bcrypt` y salt rounds dinámicos.
- **Protección JWT:** Endpoints autenticados mediante JSON Web Tokens con expiración configurable.
- **Rate Limiting:** Limitación de peticiones para mitigar ataques de fuerza bruta en login (5 req/15min) y abuso de transferencias (1 req/seg).
- **Validación Estricta:** Inputs validados en la capa de aplicación antes de procesar la lógica de negocio.

---

## ⚙️ Requisitos Previos e Instalación

1. **Clonar e instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar variables de entorno:**  
   Crear archivo `.env` basado en las siguientes variables:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASS=tu_password
   DB_NAME=billetera_virtual
   JWT_SECRET=un_secreto_muy_dificil_de_adivinar
   CORS_ORIGIN=http://127.0.0.1:5500
   PORT=3000
   ```

3. **Inicializar la Base de Datos:**  
   Ejecutar el script SQL proporcionado para crear el schema.
   ```bash
   mysql -u root -p < schema.sql
   ```

4. **Iniciar el servidor en producción/desarrollo:**
   ```bash
   node server.js
   ```

---

## 🧪 Test de Concurrencia (Stress Test)

Incluimos un script de prueba (`test-concurrencia.js`) para demostrar la efectividad del Pessimistic Locking.

**Escenario:** Un usuario con $500 de saldo intenta realizar 10 transferencias de $100 en paralelo. Sin bloqueo, el saldo quedaría en negativo. Con nuestra arquitectura, la BD encola las transacciones de forma segura.

**Ejecución:**
1. Obtén un token JWT válido haciendo login.
2. Pégalo en la variable `jwtToken` del archivo `test-concurrencia.js`.
3. Ejecuta: `node test-concurrencia.js`
4. **Resultado esperado:** Solo 5 transferencias serán exitosas (Atomicidad garantizada). Las 5 restantes recibirán un error 400 (Saldo insuficiente).

---

## 📡 Documentación de la API

### Auth (`/api/auth`)
| Método | Ruta | Descripción | Auth |
|--------|------|-------------|------|
| POST | `/register` | Registra usuario (Saldo inicial: 1000) | ❌ |
| POST | `/login` | Autentica y devuelve JWT | ❌ |

### Billetera (`/api/billetera`)
| Método | Ruta | Descripción | Auth |
|--------|------|-------------|------|
| GET | `/saldo` | Consulta saldo actual | ✅ User/Admin |
| GET | `/historial` | Historial propio | ✅ User/Admin |
| POST | `/transferir` | Transfiere fondos | ✅ User/Admin |

### Admin (`/api/admin`)
| Método | Ruta | Descripción | Auth |
|--------|------|-------------|------|
| GET | `/usuarios` | Lista todos los usuarios | ✅ Admin |
| POST | `/topup` | Recarga saldo de un usuario | ✅ Admin |
| GET | `/historial-general`| Log global de transferencias | ✅ Admin |