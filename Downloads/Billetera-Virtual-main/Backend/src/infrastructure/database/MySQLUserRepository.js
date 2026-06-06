const UserRepository = require('../../domain/ports/UserRepository');
const User = require('../../domain/entities/User');

/**
 * Adaptador de Infraestructura: Implementación concreta del Puerto UserRepository.
 * Traduce los datos relacionales de MySQL a entidades de dominio, 
 * asegurando que la capa de dominio permanezca agnóstica al motor de BD.
 */
class MySQLUserRepository extends UserRepository {
    constructor(pool) {
        super();
        this.pool = pool;
    }

    async findByEmail(email) {
        const [rows] = await this.pool.query('SELECT * FROM usuarios WHERE email = ?', [email]);
        return rows.length > 0 ? new User(rows[0]) : null;
    }

    async findById(id) {
        const [rows] = await this.pool.query('SELECT * FROM usuarios WHERE id = ?', [id]);
        return rows.length > 0 ? new User(rows[0]) : null;
    }

    async save({ username, email, password, role, saldo }) {
        await this.pool.query(
            'INSERT INTO usuarios (username, email, password, role, saldo) VALUES (?, ?, ?, ?, ?)',
            [username, email, password, role, saldo]
        );
    }

    async lockRowForUpdate(id, connection) {
        const [rows] = await connection.query('SELECT * FROM usuarios WHERE id = ? FOR UPDATE', [id]);
        return rows.length > 0 ? new User(rows[0]) : null;
    }

    async findByIdentifierForUpdate(identifier, connection) {
        const [rows] = await connection.query('SELECT * FROM usuarios WHERE username = ? OR email = ? FOR UPDATE', [identifier, identifier]);
        return rows.length > 0 ? new User(rows[0]) : null;
    }

    async updateBalance(id, amount, connection = null) {
        const query = 'UPDATE usuarios SET saldo = saldo + ? WHERE id = ?';
        if (connection) {
            await connection.query(query, [amount, id]);
        } else {
            await this.pool.query(query, [amount, id]);
        }
    }

    async findAll() {
        const [rows] = await this.pool.query('SELECT id, username, email, role, saldo, created_at FROM usuarios');
        return rows.map(row => new User(row));
    }
}

module.exports = MySQLUserRepository;