/**
 * Controlador: Administración
 * Gestiona las peticiones exclusivas del rol Admin.
 */
class AdminController {
    constructor(adminUseCase) {
        this.adminUseCase = adminUseCase;
    }

    listUsers = async (req, res) => {
        try {
            const users = await this.adminUseCase.listUsers();
            res.json(users);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    topUp = async (req, res) => {
        try {
            const { usuarioId, monto } = req.body;
            const result = await this.adminUseCase.topUp({ usuarioId, monto });
            res.json(result);
        } catch (error) {
            const status = error.message.includes('no encontrado') ? 404 : 400;
            res.status(status).json({ error: error.message });
        }
    }

    getGeneralHistory = async (req, res) => {
        try {
            const history = await this.adminUseCase.getGeneralHistory();
            res.json(history);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = AdminController;