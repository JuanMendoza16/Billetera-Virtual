const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Importar Rutas
const authRoutes = require('./src/presentation/routes/authRoutes');
const walletRoutes = require('./src/presentation/routes/walletRoutes');
const adminRoutes = require('./src/presentation/routes/adminRoutes');

const app = express();

// Middlewares globales de Express
app.use(express.json());
app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5500',
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Registro de Rutas (Entry Points)
app.use('/api/auth', authRoutes);
app.use('/api/billetera', walletRoutes);
app.use('/api/admin', adminRoutes);

// Inicialización del servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Arquitectura Clean iniciada. Servidor corriendo en el puerto ${PORT}`);
});