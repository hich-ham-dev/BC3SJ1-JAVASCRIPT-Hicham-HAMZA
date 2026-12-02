process.loadEnvFile?.(require('path').join(__dirname, '.env'))
if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET manquant dans .env')

const express = require('express')
const fs = require('fs')
const path = require('path')
const http = require('http')
const https = require('https')
const server = require('./server')
const baseUrl = ''

const PORT = process.env.PORT || 3000
const SSL_KEY = process.env.SSL_KEY || path.join(__dirname, 'certs/key.pem')
const SSL_CERT = process.env.SSL_CERT || path.join(__dirname, 'certs/cert.pem')

const app = express()

app.use(`${baseUrl}/`,server)

app.get(`${baseUrl}/*`, (req, res) => {
  res.sendFile(path.join(__dirname, 'client/build', 'index.html'));
});

if (fs.existsSync(SSL_KEY) && fs.existsSync(SSL_CERT)) {
    https.createServer({
        key: fs.readFileSync(SSL_KEY),
        cert: fs.readFileSync(SSL_CERT)
    }, app).listen(PORT, () => {
        console.info(`server démarré sur https://localhost:${PORT}`)
    })
} else {
    console.warn(`Certificats introuvables (${SSL_KEY}, ${SSL_CERT}) : démarrage en HTTP`)
    http.createServer(app).listen(PORT, () => {
        console.info(`server démarré sur http://localhost:${PORT}`)
    })
}
