const userRepository = require('../repositories/userRepository')
const HttpError = require('../utils/HttpError')

async function getAll() {
    return userRepository.findAll()
}

async function getById(id) {
    const user = await userRepository.findById(id)
    if (!user) {
        throw new HttpError(404, 'Utilisateur introuvable')
    }
    return user
}

async function update(id, data) {
    const user = await getById(id)
    await userRepository.update(id, { ...user, ...data })
    return getById(id)
}

module.exports = { getAll, getById, update }
