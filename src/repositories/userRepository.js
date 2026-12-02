const pool = require('../db/pool')

const COLUMNS = 'id, nom, prenom, email, role, date_inscription'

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
    const [rows] = await pool.execute(`SELECT ${COLUMNS} FROM utilisateurs`)
    return rows.map(toUser)
}

async function findById(id) {
    const [rows] = await pool.execute(`SELECT ${COLUMNS} FROM utilisateurs WHERE id = ?`, [id])
    return rows[0] ? toUser(rows[0]) : null
}

async function findCredentialsByEmail(email) {
    const [rows] = await pool.execute('SELECT id, email, role, mot_de_passe FROM utilisateurs WHERE email = ?', [email])
    if (!rows[0]) {
        return null
    }
    const { mot_de_passe, ...user } = rows[0]
    return { ...user, passwordHash: mot_de_passe }
}

async function findIdByEmail(email) {
    const [rows] = await pool.execute('SELECT id FROM utilisateurs WHERE email = ?', [email])
    return rows[0]?.id ?? null
}

async function create(user) {
    const [result] = await pool.execute(
        'INSERT INTO utilisateurs (nom, prenom, email, mot_de_passe, role) VALUES (?, ?, ?, ?, ?)',
        [user.lastName, user.firstName, user.email, user.passwordHash, user.role]
    )
    return result.insertId
}

async function update(id, user) {
    await pool.execute(
        'UPDATE utilisateurs SET nom = ?, prenom = ?, email = ?, role = ? WHERE id = ?',
        [user.lastName, user.firstName, user.email, user.role, id]
    )
}

async function count() {
    const [rows] = await pool.execute('SELECT COUNT(*) AS total FROM utilisateurs')
    return rows[0].total
}

module.exports = { findAll, findById, findCredentialsByEmail, findIdByEmail, create, update, count }
