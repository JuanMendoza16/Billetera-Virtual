/**
 * Caso de Uso: Billetera (Transferencias, Saldo, Historial)
 * Implementa la lógica de transacciones financieras seguras.
 * Resuelve el problema de concurrencia utilizando bloqueo pesimista (FOR UPDATE).
 */
class WalletUseCase {
    constructor(userRepository, transactionRepository, dbPool) {
        this.userRepository = userRepository;
        this.transactionRepository = transactionRepository;
        this.dbPool = dbPool;
    }

    async getBalance(userId) {
        const user = await this.userRepository.findById(userId);
        if (!user) throw new Error('Usuario no encontrado.');
        return { saldo: user.saldo };
    }

    async getHistory(userId) {
        return await this.transactionRepository.findByUserId(userId);
    }

    async transfer({ emisorId, destinoIdentificador, monto }) {
        const montoNum = parseFloat(monto);
        if (isNaN(montoNum) || montoNum <= 0) throw new Error('El monto debe ser un número positivo y mayor a cero.');

        // Obtener conexión exclusiva para manejar la transacción manual
        const connection = await this.dbPool.getConnection();

        try {
            await connection.beginTransaction();

            // 1. Bloquear fila del emisor (Prevención de Race Conditions - Pessimistic Locking)
            const emisor = await this.userRepository.lockRowForUpdate(emisorId, connection);
            if (!emisor.canAfford(montoNum)) {
                throw new Error('Saldo insuficiente para realizar la transferencia.');
            }

            // 2. Buscar y bloquear al receptor
            const receptor = await this.userRepository.findByIdentifierForUpdate(destinoIdentificador, connection);
            if (!receptor) throw new Error('El usuario destinatario no existe.');
            
            if (emisor.id === receptor.id) throw new Error('No está permitido transferirse créditos a uno mismo.');

            // 3. Ejecutar operaciones atómicas
            await this.userRepository.updateBalance(emisor.id, -montoNum, connection);
            await this.userRepository.updateBalance(receptor.id, montoNum, connection);

            // 4. Registrar inmutablemente en el historial
            await this.transactionRepository.save(emisor.id, receptor.id, montoNum, connection);

            await connection.commit();
            return { message: `Transferencia de ${montoNum} créditos realizada con éxito.` };

        } catch (error) {
            await connection.rollback();
            throw error; // Propagar el error al controlador
        } finally {
            connection.release(); // Siempre liberar la conexión al pool
        }
    }
}

module.exports = WalletUseCase;