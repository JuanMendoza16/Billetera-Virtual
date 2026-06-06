const express = require('express');
const router = express.Router();

// Inyección de Dependencias
const pool = require('../../infrastructure/config/database');
const MySQLUserRepository = require('../../infrastructure/database/MySQLUserRepository');
const MySQLTransactionRepository = require('../../infrastructure/database/MySQLTransactionRepository');
const AdminUseCase = require('../../application/use_cases/AdminUseCase');
const AdminController = require('../controllers/adminController');

const userRepo = new MySQLUserRepository(pool);
const transactionRepo = new MySQLTransactionRepository(pool);
const adminUseCase = new AdminUseCase(userRepo, transactionRepo);
const adminController = new AdminController(adminUseCase);

// Middlewares de Seguridad
const { autenticarToken, esAdmin } = require('../middlewares/authMiddleware');

// Rutas Protegidas por RBAC (Requieren JWT válido + Rol Admin)
router.get('/usuarios', autenticarToken, esAdmin, adminController.listUsers);
router.post('/topup', autenticarToken, esAdmin, adminController.topUp);
router.get('/historial-general', autenticarToken, esAdmin, adminController.getGeneralHistory);

module.exports = router;