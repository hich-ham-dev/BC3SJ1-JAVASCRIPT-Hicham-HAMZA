const bookRepository = require('../repositories/bookRepository')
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
    const id = await bookRepository.create({ ...data, status: data.status || 'disponible' })
    return getById(id)
}

async function update(id, data) {
    const book = await getById(id)
    await bookRepository.update(id, { ...book, ...data })
    return getById(id)
}

async function remove(id) {
    await getById(id)
    await bookRepository.remove(id)
}

module.exports = { getAll, getById, create, update, remove }
