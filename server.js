const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();
app.use(express.json());

// 1. Configuración de CORS Protegido (Req 8)
app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5500',
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Pool de conexiones a MySQL (Req 2)
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// --- BONUS: Rate Limiting ---
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 5,
    message: { error: 'Demasiados intentos de login. Intente más tarde.' }
});

const transferLimiter = rateLimit({
    windowMs: 1000, // 1 segundo
    max: 1,
    message: { error: 'Límite de una transferencia por segundo.' }
});


// --- MIDDLEWARES DE SEGURIDAD ---

// Autenticación JWT (Req 3 y 6)
const autenticarToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ error: 'Acceso denegado. Token no provisto.' });

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: 'Token inválido o expirado.' });
        req.user = user; // Guarda id, email y role en la req
        next();
    });
};

// Autorización por Rol (Req 5)
const esAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Acceso denegado. Se requieren permisos de Administrador.' });
    }
    next();
};


// --- ENDPOINTS PÚBLICOS ---

// Registro de Usuarios (Req 1, 4)
app.post('/api/auth/register', async (req, res) => {
    const { username, email, password, role } = req.body;

    // Validación de inputs (Req 4)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!username || username.trim().length < 3) return res.status(400).json({ error: 'Username inválido (mínimo 3 caracteres).' });
    if (!email || !emailRegex.test(email)) return res.status(400).json({ error: 'Formato de Email inválido.' });
    if (!password || password.length < 6) return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres.' });
    
    const userRole = (role === 'admin') ? 'admin' : 'user';

    try {
        // Hasheo de contraseña con BCrypt (Req 1)
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Query parametrizada (Req 2) - Saldo inicial 1000 (Funcionalidad 3)
        const sql = 'INSERT INTO usuarios (username, email, password, role, saldo) VALUES (?, ?, ?, ?, 1000.00)';
        await pool.query(sql, [username, email, hashedPassword, userRole]);

        res.status(201).json({ message: 'Usuario registrado con éxito. Saldo inicial: 1000 créditos.' });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ error: 'El username o email ya se encuentra registrado.' });
        }
        res.status(500).json({ error: 'Error interno del servidor.' });
    }
});

// Login de Usuarios (Req 3, Bonus Rate Limit)
app.post('/api/auth/login', loginLimiter, async (req, res) => {
    const { email, password } = req.body;

    try {
        // Query parametrizada para buscar usuario
        const [rows] = await pool.query('SELECT * FROM usuarios WHERE email = ?', [email]);
        if (rows.length === 0) return res.status(401).json({ error: 'Credenciales incorrectas.' });

        const user = rows[0];

        // Verificar contraseña
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) return res.status(401).json({ error: 'Credenciales incorrectas.' });

        // Generar JWT
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '2h' }
        );

        res.json({ token, user: { username: user.username, email: user.email, role: user.role } });
    } catch (error) {
        res.status(500).json({ error: 'Error interno del servidor.' });
    }
});


// --- ENDPOINTS DE USUARIO AUTENTICADO ---

// Ver mi saldo actual (Req 6 - Aislamiento estricto)
app.get('/api/billetera/saldo', autenticarToken, async (req, res) => {
    try {
        // Aislamiento: Se consulta directamente usando el ID del Token verificado, no un parámetro de la URL
        const [rows] = await pool.query('SELECT saldo FROM usuarios WHERE id = ?', [req.user.id]);
        res.json({ saldo: rows[0].saldo });
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener el saldo.' });
    }
});

// Transferir Créditos (Req 4, Req 7 Transacciones, Bonus Concurrencia)
app.post('/api/billetera/transferir', autenticarToken, transferLimiter, async (req, res) => {
    const { destinoIdentificador, monto } = req.body;
    const emisorId = req.user.id;

    // 1. Validaciones de negocio e inputs iniciales
    const montoNum = parseFloat(monto);
    if (isNaN(montoNum) || montoNum <= 0) {
        return res.status(400).json({ error: 'El monto debe ser un número positivo y mayor a cero.' });
    }

    // Obtener una conexión exclusiva del pool para manejar la transacción manualmente
    const connection = await pool.getConnection();

    try {
        // INICIAR TRANSACCIÓN (Req 7)
        await connection.beginTransaction();

        // 2. Buscar y Bloquear la fila del Emisor para evitar Race Conditions (Bonus Concurrencia)
        // 'FOR UPDATE' congela la fila del emisor hasta que termine la transacción.
        const [emisores] = await connection.query(
            'SELECT id, saldo FROM usuarios WHERE id = ? FOR UPDATE', 
            [emisorId]
        );
        const emisor = emisores[0];

        // 3. Validar saldo suficiente
        if (emisor.saldo < montoNum) {
            await connection.rollback();
            connection.release();
            return res.status(400).json({ error: 'Saldo insuficiente para realizar la transferencia.' });
        }

        // 4. Buscar y Bloquear al receptor (por username o email)
        const [receptores] = await connection.query(
            'SELECT id, saldo FROM usuarios WHERE username = ? OR email = ? FOR UPDATE',
            [destinoIdentificador, destinoIdentificador]
        );

        if (receptores.length === 0) {
            await connection.rollback();
            connection.release();
            return res.status(404).json({ error: 'El usuario destinatario no existe.' });
        }

        const receptor = receptores[0];

        // Regla de negocio: No transferirse a uno mismo
        if (emisor.id === receptor.id) {
            await connection.rollback();
            connection.release();
            return res.status(400).json({ error: 'No está permitido transferirse créditos a uno mismo.' });
        }

        // 5. Ejecutar operaciones matemáticas en la BD
        // Descontar al emisor
        await connection.query('UPDATE usuarios SET saldo = saldo - ? WHERE id = ?', [montoNum, emisor.id]);
        // Acreditar al receptor
        await connection.query('UPDATE usuarios SET saldo = saldo + ? WHERE id = ?', [montoNum, receptor.id]);

        // 6. Registrar en el historial (Inmutable)
        await connection.query(
            'INSERT INTO transferencias (emisor_id, receptor_id, monto) VALUES (?, ?, ?)',
            [emisor.id, receptor.id, montoNum]
        );

        // Confirmar la transacción de forma Atómica
        await connection.commit();
        res.json({ message: `Transferencia de ${montoNum} créditos realizada con éxito.` });

    } catch (error) {
        // Ante cualquier error intermedio, se revierte todo (No se altera ningún saldo)
        await connection.rollback();
        res.status(500).json({ error: 'Error crítico en la transferencia. Operación revertida.' });
    } finally {
        // Liberar la conexión de vuelta al pool
        connection.release();
    }
});

// Ver mi historial (Req 6 - Aislamiento)
app.get('/api/billetera/historial', autenticarToken, async (req, res) => {
    try {
        // Consulta forzada al ID del token. Trae enviados y recibidos.
        const sql = `
            SELECT t.id, t.monto, t.fecha,
                   u_emisor.username AS emisor,
                   u_receptor.username AS receptor
            FROM transferencias t
            JOIN usuarios u_emisor ON t.emisor_id = u_emisor.id
            JOIN usuarios u_receptor ON t.receptor_id = u_receptor.id
            WHERE t.emisor_id = ? OR t.receptor_id = ?
            ORDER BY t.fecha DESC
        `;
        const [rows] = await pool.query(sql, [req.user.id, req.user.id]);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener el historial.' });
    }
});


// --- ENDPOINTS DE PANEL ADMIN (Req 5 - RBAC) ---

// Ver lista de todos los usuarios (Funcionalidad 7)
app.get('/api/admin/usuarios', autenticarToken, esAdmin, async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT id, username, email, role, saldo, created_at FROM usuarios');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener la lista de usuarios.' });
    }
});

// Top-up Manual (Funcionalidad 8)
app.post('/api/admin/topup', autenticarToken, esAdmin, async (req, res) => {
    const { usuarioId, monto } = req.body;
    const montoNum = parseFloat(monto);

    if (isNaN(montoNum) || montoNum <= 0) {
        return res.status(400).json({ error: 'Monto de recarga inválido.' });
    }

    try {
        const [result] = await pool.query('UPDATE usuarios SET saldo = saldo + ? WHERE id = ?', [montoNum, usuarioId]);
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Usuario no encontrado.' });

        res.json({ message: `Recarga exitosa de ${montoNum} créditos al usuario ID ${usuarioId}.` });
    } catch (error) {
        res.status(500).json({ error: 'Error al procesar la recarga.' });
    }
});

// Ver historial completo del sistema (Funcionalidad 9)
app.get('/api/admin/historial-general', autenticarToken, esAdmin, async (req, res) => {
    try {
        const sql = `
            SELECT t.id, t.monto, t.fecha, u_emisor.username AS emisor, u_receptor.username AS receptor
            FROM transferencias t
            JOIN usuarios u_emisor ON t.emisor_id = u_emisor.id
            JOIN usuarios u_receptor ON t.receptor_id = u_receptor.id
            ORDER BY t.fecha DESC
        `;
        const [rows] = await pool.query(sql);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener el historial general.' });
    }
});


// Iniciar el servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor seguro corriendo en el puerto ${PORT}`);
});