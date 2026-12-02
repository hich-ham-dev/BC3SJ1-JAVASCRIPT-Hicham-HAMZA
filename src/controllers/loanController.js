const loanService = require('../services/loanService')

async function borrow(req, res) {
    res.status(201).json(await loanService.borrow(req.body?.bookId, req.user))
}

async function history(req, res) {
    res.json(await loanService.getHistory(req.user))
}

async function returnBook(req, res) {
    res.json(await loanService.returnBook(req.params.id, req.user))
}

module.exports = { borrow, history, returnBook }
