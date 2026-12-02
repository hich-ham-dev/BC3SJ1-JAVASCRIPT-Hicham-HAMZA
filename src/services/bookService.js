const bookRepository = require('../repositories/bookRepository')
const BOOK_STATUS = require('../constants/bookStatus')
const HttpError = require('../utils/HttpError')
const { requireFields, requireId, requireMaxLength, requireDate, requireHttpUrl } = require('../utils/validation')

const BOOK_FIELDS = ['title', 'author', 'publicationDate', 'isbn', 'description', 'cover']
const MAX_LENGTHS = { title: 255, author: 255, isbn: 13, cover: 255 }

function validateBook(data, { partial = false } = {}) {
    const fields = partial ? BOOK_FIELDS.filter(field => data?.[field] !== undefined) : BOOK_FIELDS
    requireFields(data, fields)

    const book = Object.fromEntries(fields.map(field => [field, data[field].trim()]))

    for (const [field, max] of Object.entries(MAX_LENGTHS)) {
        if (book[field] !== undefined) {
            requireMaxLength(field, book[field], max)
        }
    }
    if (book.publicationDate !== undefined) {
        requireDate('publicationDate', book.publicationDate)
    }
    if (book.cover !== undefined) {
        requireHttpUrl('cover', book.cover)
    }

    return book
}

async function getAll() {
    return bookRepository.findAll()
}

async function getById(id) {
    const book = await bookRepository.findById(requireId(id))
    if (!book) {
        throw new HttpError(404, 'Livre introuvable')
    }
    return book
}

async function create(data) {
    const book = validateBook(data)
    const id = await bookRepository.create({ ...book, status: BOOK_STATUS.AVAILABLE })
    return getById(id)
}

async function update(id, data) {
    const book = await getById(id)
    const changes = validateBook(data, { partial: true })
    await bookRepository.update(book.id, { ...book, ...changes })
    return getById(book.id)
}

async function remove(id) {
    const book = await getById(id)
    try {
        await bookRepository.remove(book.id)
    } catch (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            throw new HttpError(409, 'Impossible de supprimer un livre qui a un historique d\'emprunts')
        }
        throw error
    }
}

module.exports = { getAll, getById, create, update, remove }
