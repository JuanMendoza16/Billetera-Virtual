const express = require('express');
const router = express.Router();
const { autenticarToken } = require('../middlewares/authMiddleware');
const rateLimit = require('express-rate-limit');

// Inyección de Dependencias manual en la ruta (Composición de Raíz)
const pool = require('../../infrastructure/config/database');
const MySQLUserRepository = require('../../infrastructure/database/MySQLUserRepository');
const MySQLTransactionRepository = require('../../infrastructure/database/MySQLTransactionRepository');
const WalletUseCase = require('../../application/use_cases/WalletUseCase');
const WalletController = require('../controllers/walletController');

const userRepo = new MySQLUserRepository(pool);
const transactionRepo = new MySQLTransactionRepository(pool);
const walletUseCase = new WalletUseCase(userRepo, transactionRepo, pool);
const walletController = new WalletController(walletUseCase);

const transferLimiter = rateLimit({
    windowMs: 1000, max: 1,
    message: { error: 'Límite de una transferencia por segundo.' }
});

router.get('/saldo', autenticarToken, walletController.getBalance);
router.get('/historial', autenticarToken, walletController.getHistory);
router.post('/transferir', autenticarToken, transferLimiter, walletController.transfer);

module.exports = router;