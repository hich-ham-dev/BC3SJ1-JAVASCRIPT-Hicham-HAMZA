const pool = require('../db/pool')

const COLUMNS = 'id, utilisateur_id, livre_id, date_emprunt, date_retour_prevue, date_retour_effective'

function toLoan(row) {
    return {
        id: row.id,
        userId: row.utilisateur_id,
        bookId: row.livre_id,
        borrowedAt: row.date_emprunt,
        dueDate: row.date_retour_prevue,
        returnedAt: row.date_retour_effective,
    }
}

async function findByIdForUpdate(id, db) {
    const [rows] = await db.execute(`SELECT ${COLUMNS} FROM emprunts WHERE id = ? FOR UPDATE`, [id])
    return rows[0] ? toLoan(rows[0]) : null
}

async function findActiveByBookId(bookId, db = pool) {
    const [rows] = await db.execute(
        `SELECT ${COLUMNS} FROM emprunts WHERE livre_id = ? AND date_retour_effective IS NULL`,
        [bookId]
    )
    return rows[0] ? toLoan(rows[0]) : null
}

async function findByUserIdWithBook(userId) {
    const [rows] = await pool.execute(
        `SELECT e.id, e.utilisateur_id, e.livre_id, e.date_emprunt, e.date_retour_prevue, e.date_retour_effective,
                e.date_retour_effective IS NULL AND e.date_retour_prevue < CURDATE() AS en_retard,
                l.titre, l.auteur, l.photo_url
         FROM emprunts e
         JOIN livres l ON l.id = e.livre_id
         WHERE e.utilisateur_id = ?
         ORDER BY e.date_emprunt DESC, e.id DESC`,
        [userId]
    )
    return rows.map(row => ({
        ...toLoan(row),
        isOverdue: Boolean(row.en_retard),
        book: { id: row.livre_id, title: row.titre, author: row.auteur, cover: row.photo_url },
    }))
}

async function findActiveWithUserAndBook() {
    const [rows] = await pool.execute(
        `SELECT e.id, e.utilisateur_id, e.livre_id, e.date_emprunt, e.date_retour_prevue, e.date_retour_effective,
                DATEDIFF(e.date_retour_prevue, CURDATE()) AS jours_restants,
                u.prenom, u.email, l.titre
         FROM emprunts e
         JOIN utilisateurs u ON u.id = e.utilisateur_id
         JOIN livres l ON l.id = e.livre_id
         WHERE e.date_retour_effective IS NULL`
    )
    return rows.map(row => ({
        ...toLoan(row),
        daysLeft: row.jours_restants,
        user: { firstName: row.prenom, email: row.email },
        book: { title: row.titre },
    }))
}

async function create({ userId, bookId, durationDays }, db = pool) {
    const [result] = await db.execute(
        `INSERT INTO emprunts (utilisateur_id, livre_id, date_emprunt, date_retour_prevue)
         VALUES (?, ?, CURDATE(), CURDATE() + INTERVAL ? DAY)`,
        [userId, bookId, durationDays]
    )
    return result.insertId
}

async function markReturned(id, db = pool) {
    await db.execute('UPDATE emprunts SET date_retour_effective = CURDATE() WHERE id = ?', [id])
}

module.exports = { findByIdForUpdate, findActiveByBookId, findByUserIdWithBook, findActiveWithUserAndBook, create, markReturned }
