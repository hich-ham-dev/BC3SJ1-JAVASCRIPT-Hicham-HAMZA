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
const isProduction = process.env.NODE_ENV === 'production'
const devCorsOrigins = 'https://localhost:3000,http://localhost:5173,https://localhost:5173'

module.exports = {
    isProduction,
    port: Number(process.env.PORT) || 3000,
    jwtSecret: process.env.JWT_SECRET,
    db: {
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME,
    },
    corsOrigins: (process.env.CORS_ORIGINS ?? (isProduction ? '' : devCorsOrigins))
        .split(',')
        .map(origin => origin.trim())
        .filter(Boolean),
    ssl: {
        key: path.resolve(root, process.env.SSL_KEY || 'certs/key.pem'),
        cert: path.resolve(root, process.env.SSL_CERT || 'certs/cert.pem'),
    },
    rateLimit: {
        apiMax: Number(process.env.RATE_LIMIT_API_MAX) || 300,
    },
    mail: {
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        user: process.env.SMTP_USER,
        password: process.env.SMTP_PASSWORD,
        from: process.env.MAIL_FROM || 'Bibliothèque <no-reply@bibliotheque.local>',
    },
    reminders: {
        cron: process.env.REMINDER_CRON || '0 9 * * *',
        timezone: process.env.REMINDER_TIMEZONE || 'Europe/Paris',
    },
}
