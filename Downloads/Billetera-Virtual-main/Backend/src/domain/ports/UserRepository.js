/**
 * Puerto de Dominio (Interfaz): UserRepository
 * Define el contrato que la infraestructura debe cumplir. 
 * Aplicamos el Principio de Inversión de Dependencias (DIP): 
 * El dominio define QUÉ necesita, la infraestructura CÓMO lo provee.
 */
class UserRepository {
    async findByEmail(email) { throw new Error("Method not implemented"); }
    async findById(id) { throw new Error("Method not implemented"); }
    async save(user) { throw new Error("Method not implemented"); }
    async lockRowForUpdate(id, connection) { throw new Error("Method not implemented"); }
    async updateBalance(id, amount, connection) { throw new Error("Method not implemented"); }
    async findAll() { throw new Error("Method not implemented"); }
}

module.exports = UserRepository;