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

function requireMaxLength(field, value, max) {
    if (value.length > max) {
        throw new HttpError(400, `${field} : ${max} caractères maximum`)
    }
}

function requireDate(field, value) {
    const date = new Date(`${value}T00:00:00Z`)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
        throw new HttpError(400, `${field} : date invalide (format AAAA-MM-JJ)`)
    }
}

function requireHttpUrl(field, value) {
    let url
    try {
        url = new URL(value)
    } catch {
        throw new HttpError(400, `${field} : URL invalide`)
    }
    if (!['http:', 'https:'].includes(url.protocol)) {
        throw new HttpError(400, `${field} : seules les URL http et https sont acceptées`)
    }
}

module.exports = { requireFields, requireEmail, requireId, requireMaxLength, requireDate, requireHttpUrl }
