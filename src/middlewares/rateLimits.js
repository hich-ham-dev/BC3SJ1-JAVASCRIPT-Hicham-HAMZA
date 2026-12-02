const { rateLimit } = require('express-rate-limit')
const { rateLimit: limits } = require('../config/env')
const HttpError = require('../utils/HttpError')

const FIFTEEN_MINUTES = 15 * 60 * 1000
const ONE_HOUR = 60 * 60 * 1000

function createLimiter({ windowMs, limit, message, skipSuccessfulRequests = false }) {
    return rateLimit({
        windowMs,
        limit,
        skipSuccessfulRequests,
        standardHeaders: 'draft-8',
        legacyHeaders: false,
        handler: (req, res, next) => next(new HttpError(429, message)),
    })
}

const apiLimiter = createLimiter({
    windowMs: FIFTEEN_MINUTES,
    limit: limits.apiMax,
    message: 'Trop de requêtes, réessayez dans quelques minutes',
})

const loginLimiter = createLimiter({
    windowMs: FIFTEEN_MINUTES,
    limit: 5,
    skipSuccessfulRequests: true,
    message: 'Trop de tentatives de connexion, réessayez dans 15 minutes',
})

const registerLimiter = createLimiter({
    windowMs: ONE_HOUR,
    limit: 5,
    message: 'Trop d\'inscriptions depuis cette adresse, réessayez dans une heure',
})

module.exports = { apiLimiter, loginLimiter, registerLimiter }
