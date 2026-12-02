const userRepository = require('../repositories/userRepository')
const HttpError = require('../utils/HttpError')
const { requireEmail } = require('../utils/validation')

const ROLES = ['utilisateur', 'admin']
const EDITABLE_FIELDS = ['lastName', 'firstName', 'email', 'role']

function isAdmin(currentUser) {
    return currentUser.role === 'admin'
}

function assertCanAccess(currentUser, id) {
    if (!isAdmin(currentUser) && currentUser.id !== Number(id)) {
        throw new HttpError(403, 'Accès interdit')
    }
}

async function getAll() {
    return userRepository.findAll()
}

async function findOrFail(id) {
    const user = await userRepository.findById(id)
    if (!user) {
        throw new HttpError(404, 'Utilisateur introuvable')
    }
    return user
}

async function getById(id, currentUser) {
    assertCanAccess(currentUser, id)
    return findOrFail(id)
}

async function update(id, data, currentUser) {
    assertCanAccess(currentUser, id)
    const user = await findOrFail(id)

    if (data.role !== undefined) {
        if (!isAdmin(currentUser)) {
            throw new HttpError(403, 'Seul un admin peut modifier un rôle')
        }
        if (!ROLES.includes(data.role)) {
            throw new HttpError(400, 'Rôle invalide')
        }
    }

    if (data.email !== undefined) {
        requireEmail(data.email)
        const ownerId = await userRepository.findIdByEmail(data.email)
        if (ownerId && ownerId !== user.id) {
            throw new HttpError(409, 'Cet email est déjà utilisé')
        }
    }

    const changes = Object.fromEntries(
        EDITABLE_FIELDS.filter(field => data[field] !== undefined).map(field => [field, data[field]])
    )
    await userRepository.update(id, { ...user, ...changes })
    return findOrFail(id)
}

module.exports = { getAll, getById, update }
