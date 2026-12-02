const fs = require('fs')
const path = require('path')

const envFile = path.join(__dirname, '../../.env')
if (fs.existsSync(envFile)) {
    process.loadEnvFile(envFile)
}

const required = ['JWT_SECRET', 'DB_HOST', 'DB_USER', 'DB_NAME']
for (const key of required) {
    if (!process.env[key]) {
        throw new Error(`Variable d'environnement manquante : ${key}`)
    }
}

const root = path.join(__dirname, '../..')

module.exports = {
    port: Number(process.env.PORT) || 3000,
    jwtSecret: process.env.JWT_SECRET,
    db: {
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME,
    },
    corsOrigins: (process.env.CORS_ORIGINS || 'https://localhost:3000,http://localhost:5173,https://localhost:5173')
        .split(',')
        .map(origin => origin.trim()),
    ssl: {
        key: path.resolve(root, process.env.SSL_KEY || 'certs/key.pem'),
        cert: path.resolve(root, process.env.SSL_CERT || 'certs/cert.pem'),
    },
}
