/**
 * Entidad de Dominio: User
 * Representa la entidad pura de negocio. No tiene dependencias de la base de datos
 * ni de frameworks externos. Es inmutable mediante getters.
 */
class User {
    constructor({ id, username, email, password, role, saldo, created_at }) {
        this._id = id;
        this._username = username;
        this._email = email;
        this._password = password;
        this._role = role;
        this._saldo = parseFloat(saldo) || 0.0;
        this._created_at = created_at;
    }

    get id() { return this._id; }
    get username() { return this._username; }
    get email() { return this._email; }
    get password() { return this._password; }
    get role() { return this._role; }
    get saldo() { return this._saldo; }
    get created_at() { return this._created_at; }

    // Método de dominio: Validar si el usuario puede realizar una transacción
    canAfford(amount) {
        return this._saldo >= amount;
    }

    // Método de dominio: Verificar si es administrador
    isAdmin() {
        return this._role === 'admin';
    }
}

module.exports = User;