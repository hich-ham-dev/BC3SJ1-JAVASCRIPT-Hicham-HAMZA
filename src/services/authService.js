const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const userRepository = require('../repositories/userRepository')
const { jwtSecret } = require('../config/env')
const HttpError = require('../utils/HttpError')

async function register({ lastName, firstName, email, password, role }) {
    const passwordHash = await bcrypt.hash(password, 10)
    await userRepository.create({ lastName, firstName, email, passwordHash, role: role || 'utilisateur' })
}

async function login(email, password) {
    const user = await userRepository.findByEmailWithPassword(email)
    if (!user) {
        throw new HttpError(400, 'Utilisateur non trouvé')
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash)
    if (!isMatch) {
        throw new HttpError(400, 'Mot de passe incorrect')
    }

    return jwt.sign({ id: user.id, email: user.email, role: user.role }, jwtSecret, { expiresIn: '2h' })
}

module.exports = { register, login }
