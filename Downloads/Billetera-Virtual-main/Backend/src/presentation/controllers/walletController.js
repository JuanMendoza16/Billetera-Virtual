/**
 * Controlador: Billetera
 * Se encarga exclusivamente del manejo del ciclo HTTP (Request -> Use Case -> Response).
 * No contiene lógica de negocio.
 */
class WalletController {
    constructor(walletUseCase) {
        this.walletUseCase = walletUseCase;
    }

    getBalance = async (req, res) => {
        try {
            const data = await this.walletUseCase.getBalance(req.user.id);
            res.json(data);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    getHistory = async (req, res) => {
        try {
            const data = await this.walletUseCase.getHistory(req.user.id);
            res.json(data);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    transfer = async (req, res) => {
        try {
            const { destinoIdentificador, monto } = req.body;
            const data = await this.walletUseCase.transfer({
                emisorId: req.user.id,
                destinoIdentificador,
                monto
            });
            res.json(data);
        } catch (error) {
            // Los errores de negocio devuelven 400, los de concurrencia/sistema 500
            const status = error.message.includes('Saldo') || error.message.includes('monto') ? 400 : 500;
            res.status(status).json({ error: error.message });
        }
    }
}

module.exports = WalletController;