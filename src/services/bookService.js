const bookRepository = require('../repositories/bookRepository')
const BOOK_STATUS = require('../constants/bookStatus')
const HttpError = require('../utils/HttpError')

async function getAll() {
    return bookRepository.findAll()
}

async function getById(id) {
    const book = await bookRepository.findById(id)
    if (!book) {
        throw new HttpError(404, 'Livre introuvable')
    }
    return book
}

async function create(data) {
    const id = await bookRepository.create({ ...data, status: BOOK_STATUS.AVAILABLE })
    return getById(id)
}

async function update(id, data) {
    const book = await getById(id)
    await bookRepository.update(id, { ...book, ...data, status: book.status })
    return getById(id)
}

async function remove(id) {
    await getById(id)
    try {
        await bookRepository.remove(id)
    } catch (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            throw new HttpError(409, 'Impossible de supprimer un livre qui a un historique d\'emprunts')
        }
        throw error
    }
}

module.exports = { getAll, getById, create, update, remove }
