const jwt = require('jsonwebtoken');
require('dotenv').config();

/**
 * Adaptador de Infraestructura: Servicio JWT
 * Aísla la lógica del paquete 'jsonwebtoken' para que los Casos de Uso
 * no dependan directamente de librerías de terceros (DIP).
 */
class JwtTokenService {
    generate(payload) {
        return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '2h' });
    }

    verify(token) {
        return jwt.verify(token, process.env.JWT_SECRET);
    }
}

module.exports = JwtTokenService;