const pool = require('../db/pool')

function toUser(row) {
    return {
        id: row.id,
        lastName: row.nom,
        firstName: row.prenom,
        email: row.email,
        role: row.role,
        registeredAt: row.date_inscription,
    }
}

async function findAll() {
    const [rows] = await pool.query('SELECT * FROM utilisateurs')
    return rows.map(toUser)
}

async function findById(id) {
    const [rows] = await pool.query('SELECT * FROM utilisateurs WHERE id = ?', [id])
    return rows[0] ? toUser(rows[0]) : null
}

async function findByEmailWithPassword(email) {
    const [rows] = await pool.query('SELECT * FROM utilisateurs WHERE email = ?', [email])
    return rows[0] ? { ...toUser(rows[0]), passwordHash: rows[0].mot_de_passe } : null
}

async function create(user) {
    const [result] = await pool.query(
        'INSERT INTO utilisateurs (nom, prenom, email, mot_de_passe, role) VALUES (?, ?, ?, ?, ?)',
        [user.lastName, user.firstName, user.email, user.passwordHash, user.role]
    )
    return result.insertId
}

async function update(id, user) {
    await pool.query(
        'UPDATE utilisateurs SET nom = ?, prenom = ?, email = ?, role = ? WHERE id = ?',
        [user.lastName, user.firstName, user.email, user.role, id]
    )
}

async function count() {
    const [rows] = await pool.query('SELECT COUNT(*) AS total FROM utilisateurs')
    return rows[0].total
}

module.exports = { findAll, findById, findByEmailWithPassword, create, update, count }
