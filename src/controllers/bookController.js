const bookService = require('../services/bookService')

async function list(req, res) {
    res.json(await bookService.getAll())
}

async function show(req, res) {
    res.json(await bookService.getById(req.params.id))
}

async function create(req, res) {
    res.status(201).json(await bookService.create(req.body))
}

async function update(req, res) {
    res.json(await bookService.update(req.params.id, req.body))
}

async function remove(req, res) {
    await bookService.remove(req.params.id)
    res.status(204).end()
}

module.exports = { list, show, create, update, remove }
