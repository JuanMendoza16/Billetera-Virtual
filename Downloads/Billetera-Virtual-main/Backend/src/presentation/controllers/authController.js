/**
 * Controlador: Autenticación
 * Gestiona el ciclo de vida HTTP de las peticiones de registro y login.
 * No contiene lógica de negocio, delega el procesamiento al AuthUseCase.
 */
class AuthController {
    constructor(authUseCase) {
        this.authUseCase = authUseCase;
    }

    register = async (req, res) => {
        try {
            const { username, email, password, role } = req.body;
            const result = await this.authUseCase.register({ username, email, password, role });
            res.status(201).json(result);
        } catch (error) {
            // Diferenciación de errores: Duplicado de BD vs Validación de negocio
            const status = error.message.includes('ya se encuentra registrado') ? 409 : 400;
            res.status(status).json({ error: error.message });
        }
    }

    login = async (req, res) => {
        try {
            const { email, password } = req.body;
            const result = await this.authUseCase.login({ email, password });
            res.json(result);
        } catch (error) {
            res.status(401).json({ error: error.message });
        }
    }
}

module.exports = AuthController;