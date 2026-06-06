class MySQLTransactionRepository {
    constructor(pool) {
        this.pool = pool;
    }

    async save(emisorId, receptorId, monto, connection) {
        await connection.query(
            'INSERT INTO transferencias (emisor_id, receptor_id, monto) VALUES (?, ?, ?)',
            [emisorId, receptorId, monto]
        );
    }

    async findByUserId(userId) {
        const sql = `
            SELECT t.id, t.monto, t.fecha, u_emisor.username AS emisor, u_receptor.username AS receptor
            FROM transferencias t
            JOIN usuarios u_emisor ON t.emisor_id = u_emisor.id
            JOIN usuarios u_receptor ON t.receptor_id = u_receptor.id
            WHERE t.emisor_id = ? OR t.receptor_id = ?
            ORDER BY t.fecha DESC
        `;
        const [rows] = await this.pool.query(sql, [userId, userId]);
        return rows;
    }

    async findAll() {
        const sql = `
            SELECT t.id, t.monto, t.fecha, u_emisor.username AS emisor, u_receptor.username AS receptor
            FROM transferencias t
            JOIN usuarios u_emisor ON t.emisor_id = u_emisor.id
            JOIN usuarios u_receptor ON t.receptor_id = u_receptor.id
            ORDER BY t.fecha DESC
        `;
        const [rows] = await this.pool.query(sql);
        return rows;
    }
}

module.exports = MySQLTransactionRepository;