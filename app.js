const fs = require('fs')
const http = require('http')
const https = require('https')

const config = require('./src/config/env')
const app = require('./src/app')
const pool = require('./src/db/pool')
const { startReminderJob } = require('./src/jobs/reminderJob')

function createServer() {
    const { key, cert } = config.ssl
    if (fs.existsSync(key) && fs.existsSync(cert)) {
        return { protocol: 'https', server: https.createServer({ key: fs.readFileSync(key), cert: fs.readFileSync(cert) }, app) }
    }
    console.warn(`Certificats introuvables (${key}, ${cert}) : démarrage en HTTP`)
    return { protocol: 'http', server: http.createServer(app) }
}

pool.query('SELECT 1')
    .then(() => {
        console.info('Database Connected !')
        const { protocol, server } = createServer()
        server.listen(config.port, () => {
            console.info(`server démarré sur ${protocol}://localhost:${config.port}`)
        })
        startReminderJob()
    })
    .catch((err) => {
        console.error('Connexion à la base impossible :', err.message)
        process.exit(1)
    })
