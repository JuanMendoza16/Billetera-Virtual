/**
 * Caso de Uso: Administración
 * Contiene la lógica exclusiva para roles de administrador.
 */
class AdminUseCase {
    constructor(userRepository, transactionRepository) {
        this.userRepository = userRepository;
        this.transactionRepository = transactionRepository;
    }

    async listUsers() {
        return await this.userRepository.findAll();
    }

    async topUp({ usuarioId, monto }) {
        const montoNum = parseFloat(monto);
        if (isNaN(montoNum) || montoNum <= 0) throw new Error('Monto de recarga inválido.');

        const user = await this.userRepository.findById(usuarioId);
        if (!user) throw new Error('Usuario no encontrado.');

        await this.userRepository.updateBalance(usuarioId, montoNum);
        return { message: `Recarga exitosa de ${montoNum} créditos al usuario ID ${usuarioId}.` };
    }

    async getGeneralHistory() {
        return await this.transactionRepository.findAll();
    }
}

module.exports = AdminUseCase;