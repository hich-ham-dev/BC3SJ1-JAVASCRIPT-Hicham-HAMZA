const userService = require('../services/userService')

async function list(req, res) {
    res.json(await userService.getAll())
}

async function show(req, res) {
    res.json(await userService.getById(req.params.id))
}

async function update(req, res) {
    res.json(await userService.update(req.params.id, req.body))
}

function role(req, res) {
    res.json({ role: req.user.role })
}

module.exports = { list, show, update, role }
