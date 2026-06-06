const JwtTokenService = require('../../infrastructure/security/JwtTokenService');
const tokenService = new JwtTokenService();

/**
 * Middleware de Autenticación
 * Intercepta la solicitud, extrae el JWT y verifica su validez.
 * Inyecta el payload del usuario en `req.user` para los controladores.
 */
const autenticarToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ error: 'Acceso denegado. Token no provisto.' });

    try {
        const decoded = tokenService.verify(token);
        req.user = decoded; // Inyección de dependencia en la request
        next();
    } catch (err) {
        return res.status(403).json({ error: 'Token inválido o expirado.' });
    }
};

/**
 * Middleware de Autorización (RBAC)
 * Verifica que el rol inyectado por el JWT tenga permisos de administrador.
 */
const esAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Acceso denegado. Se requieren permisos de Administrador.' });
    }
    next();
};

module.exports = { autenticarToken, esAdmin };