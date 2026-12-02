const authService = require('../services/authService')

const cookieOptions = { httpOnly: true, secure: true, sameSite: 'lax' }

async function register(req, res) {
    await authService.register(req.body)
    res.status(201).json({ message: 'Utilisateur enregistré' })
}

async function login(req, res) {
    const token = await authService.login(req.body.email, req.body.password)
    res.cookie('token', token, cookieOptions)
    res.json({ token })
}

function logout(req, res) {
    res.clearCookie('token', cookieOptions)
    res.json({ message: 'Déconnexion réussie' })
}

function session(req, res) {
    res.json({ user: req.user })
}

module.exports = { register, login, logout, session }
