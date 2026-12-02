const pool = require('../db/pool')

const COLUMNS = 'id, titre, auteur, date_publication, isbn, description, statut, photo_url'

function toBook(row) {
    return {
        id: row.id,
        title: row.titre,
        author: row.auteur,
        publicationDate: row.date_publication,
        isbn: row.isbn,
        description: row.description,
        status: row.statut,
        cover: row.photo_url,
    }
}

function toColumns(book) {
    return [book.title, book.author, book.publicationDate, book.isbn, book.description, book.status, book.cover]
}

async function findAll() {
    const [rows] = await pool.execute(`SELECT ${COLUMNS} FROM livres`)
    return rows.map(toBook)
}

async function findById(id) {
    const [rows] = await pool.execute(`SELECT ${COLUMNS} FROM livres WHERE id = ?`, [id])
    return rows[0] ? toBook(rows[0]) : null
}

async function findByIdForUpdate(id, db) {
    const [rows] = await db.execute(`SELECT ${COLUMNS} FROM livres WHERE id = ? FOR UPDATE`, [id])
    return rows[0] ? toBook(rows[0]) : null
}

async function updateStatus(id, status, db = pool) {
    await db.execute('UPDATE livres SET statut = ? WHERE id = ?', [status, id])
}

async function create(book) {
    const [result] = await pool.execute(
        'INSERT INTO livres (titre, auteur, date_publication, isbn, description, statut, photo_url) VALUES (?, ?, ?, ?, ?, ?, ?)',
        toColumns(book)
    )
    return result.insertId
}

async function update(id, book) {
    await pool.execute(
        'UPDATE livres SET titre = ?, auteur = ?, date_publication = ?, isbn = ?, description = ?, statut = ?, photo_url = ? WHERE id = ?',
        [...toColumns(book), id]
    )
}

async function remove(id) {
    await pool.execute('DELETE FROM livres WHERE id = ?', [id])
}

async function count() {
    const [rows] = await pool.execute('SELECT COUNT(*) AS total FROM livres')
    return rows[0].total
}

module.exports = { findAll, findById, findByIdForUpdate, updateStatus, create, update, remove, count }
