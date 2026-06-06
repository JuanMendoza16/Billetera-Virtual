const rateLimit = require('express-rate-limit');

/**
 * Fábrica de Middlewares: Rate Limiting
 * Centraliza la configuración de limitación de tasas de peticiones.
 * Previene ataques de fuerza bruta y abuso de endpoints críticos.
 */
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos de ventana
    max: 5, // Máximo 5 intentos por IP en la ventana
    message: { error: 'Demasiados intentos de login. Intente más tarde.' },
    standardHeaders: true,
    legacyHeaders: false,
});

const transferLimiter = rateLimit({
    windowMs: 1000, // 1 segundo de ventana
    max: 1, // Máximo 1 transferencia por segundo por usuario
    message: { error: 'Límite de una transferencia por segundo.' },
    standardHeaders: true,
    legacyHeaders: false,
});

module.exports = { loginLimiter, transferLimiter };