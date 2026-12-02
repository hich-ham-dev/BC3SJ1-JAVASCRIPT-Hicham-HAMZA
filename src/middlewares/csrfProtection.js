const { corsOrigins } = require('../config/env')
const HttpError = require('../utils/HttpError')

const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS']

function originOf(url) {
    try {
        return new URL(url).origin
    } catch {
        return null
    }
}

function csrfProtection(req, res, next) {
    if (SAFE_METHODS.includes(req.method)) {
        return next()
    }

    const origin = req.get('origin')
    const referer = req.get('referer')
    if (!origin && !referer) {
        return next()
    }

    const source = origin ?? originOf(referer)
    const ownOrigin = `${req.protocol}://${req.get('host')}`
    if (source === ownOrigin || corsOrigins.includes(source)) {
        return next()
    }

    next(new HttpError(403, 'Origine de la requête non autorisée'))
}

module.exports = csrfProtection
