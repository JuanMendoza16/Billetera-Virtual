/**
 * Caso de Uso: Autenticación y Registro
 * Orquesta la lógica de creación de usuarios y verificación de credenciales.
 * Aplica el Principio de Responsabilidad Única (SRP).
 */
class AuthUseCase {
    constructor(userRepository, hashService, tokenService) {
        this.userRepository = userRepository;
        this.hashService = hashService;
        this.tokenService = tokenService;
    }

    async register({ username, email, password, role }) {
        // 1. Validación de reglas de negocio
        if (!username || username.trim().length < 3) throw new Error('Username inválido (mínimo 3 caracteres).');
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email || !emailRegex.test(email)) throw new Error('Formato de Email inválido.');
        
        if (!password || password.length < 6) throw new Error('La contraseña debe tener al menos 6 caracteres.');

        const userRole = (role === 'admin') ? 'admin' : 'user';

        // 2. Hashear contraseña (Delegado al servicio de infraestructura)
        const hashedPassword = await this.hashService.hash(password);

        // 3. Persistir a través del repositorio
        const initialBalance = 1000.00;
        await this.userRepository.save({ username, email, password: hashedPassword, role: userRole, saldo: initialBalance });

        return { message: 'Usuario registrado con éxito. Saldo inicial: 1000 créditos.' };
    }

    async login({ email, password }) {
        // 1. Buscar usuario
        const user = await this.userRepository.findByEmail(email);
        if (!user) throw new Error('Credenciales incorrectas.');

        // 2. Verificar contraseña
        const isValid = await this.hashService.compare(password, user.password);
        if (!isValid) throw new Error('Credenciales incorrectas.');

        // 3. Generar Token JWT
        const token = this.tokenService.generate({
            id: user.id,
            email: user.email,
            role: user.role
        });

        return { token, user: { username: user.username, email: user.email, role: user.role } };
    }
}

module.exports = AuthUseCase;