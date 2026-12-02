const HttpError = require('./HttpError')

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function requireFields(data, fields) {
    const missing = fields.filter(field => typeof data?.[field] !== 'string' || data[field].trim() === '')
    if (missing.length > 0) {
        throw new HttpError(400, `Champs manquants : ${missing.join(', ')}`)
    }
}

function requireEmail(email) {
    if (!EMAIL_PATTERN.test(email)) {
        throw new HttpError(400, 'Email invalide')
    }
}

function requireId(value) {
    const id = Number(value)
    if (!Number.isInteger(id) || id <= 0) {
        throw new HttpError(400, 'Identifiant invalide')
    }
    return id
}

module.exports = { requireFields, requireEmail, requireId }
