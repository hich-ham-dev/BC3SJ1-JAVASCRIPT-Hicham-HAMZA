const jwt = require('jsonwebtoken')
const { jwtSecret } = require('../config/env')
const HttpError = require('../utils/HttpError')

function authenticateToken(req, res, next) {
    const token = req.cookies.token
    if (!token) {
        return next(new HttpError(401, 'Non authentifié'))
    }

    try {
        req.user = jwt.verify(token, jwtSecret)
        next()
    } catch {
        next(new HttpError(401, 'Session invalide ou expirée'))
    }
}

function isAdmin(req, res, next) {
    if (req.user?.role !== 'admin') {
        return next(new HttpError(403, 'Accès interdit'))
    }
    next()
}

module.exports = { authenticateToken, isAdmin }
