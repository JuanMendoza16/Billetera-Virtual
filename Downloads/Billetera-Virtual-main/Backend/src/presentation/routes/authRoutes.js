const express = require('express');
const router = express.Router();

// Inyección de Dependencias (Composición de Raíz)
const pool = require('../../infrastructure/config/database');
const MySQLUserRepository = require('../../infrastructure/database/MySQLUserRepository');
const bcrypt = require('bcrypt');
const JwtTokenService = require('../../infrastructure/security/JwtTokenService');

const AuthUseCase = require('../../application/use_cases/AuthUseCase');
const AuthController = require('../controllers/authController');

const userRepo = new MySQLUserRepository(pool);
const tokenService = new JwtTokenService();

// Creamos un adaptador rápido para bcrypt que cumpla con el puerto esperado por el UseCase
const hashService = {
    hash: (pw) => bcrypt.hash(pw, 10),
    compare: (pw, hash) => bcrypt.compare(pw, hash)
};

const authUseCase = new AuthUseCase(userRepo, hashService, tokenService);
const authController = new AuthController(authUseCase);

// Middlewares
const { loginLimiter } = require('../middlewares/rateLimitMiddleware');

// Rutas
router.post('/register', authController.register);
router.post('/login', loginLimiter, authController.login);

module.exports = router;