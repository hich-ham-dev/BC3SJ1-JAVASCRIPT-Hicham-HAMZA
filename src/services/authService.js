const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const userRepository = require('../repositories/userRepository')
const { jwtSecret } = require('../config/env')
const HttpError = require('../utils/HttpError')
const { requireFields, requireEmail, requireStrongPassword } = require('../utils/validation')

const DEFAULT_ROLE = 'utilisateur'
const USER_PASSWORD_MIN_LENGTH = 12

async function register(data) {
    requireFields(data, ['lastName', 'firstName', 'email', 'password'])
    requireEmail(data.email)
    requireStrongPassword(data.password, USER_PASSWORD_MIN_LENGTH)

    if (await userRepository.findIdByEmail(data.email)) {
        throw new HttpError(409, 'Cet email est déjà utilisé')
    }

    const passwordHash = await bcrypt.hash(data.password, 10)
    await userRepository.create({
        lastName: data.lastName.trim(),
        firstName: data.firstName.trim(),
        email: data.email.trim(),
        passwordHash,
        role: DEFAULT_ROLE,
    })
}

async function login(data) {
    requireFields(data, ['email', 'password'])

    const user = await userRepository.findCredentialsByEmail(data.email)
    const isMatch = user && await bcrypt.compare(data.password, user.passwordHash)
    if (!isMatch) {
        throw new HttpError(401, 'Email ou mot de passe incorrect')
    }

    return jwt.sign({ id: user.id, email: user.email, role: user.role }, jwtSecret, { expiresIn: '2h' })
}

module.exports = { register, login }
