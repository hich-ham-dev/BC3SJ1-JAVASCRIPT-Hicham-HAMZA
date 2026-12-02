const nodemailer = require('nodemailer')
const { mail } = require('../config/env')

let transporterPromise = null

async function createTransporter() {
    if (mail.host) {
        return nodemailer.createTransport({
            host: mail.host,
            port: mail.port,
            secure: mail.port === 465,
            auth: mail.user ? { user: mail.user, pass: mail.password } : undefined,
        })
    }

    const testAccount = await nodemailer.createTestAccount()
    console.info(`SMTP non configuré : utilisation d'Ethereal (${testAccount.user})`)
    return nodemailer.createTransport({
        host: testAccount.smtp.host,
        port: testAccount.smtp.port,
        secure: testAccount.smtp.secure,
        auth: { user: testAccount.user, pass: testAccount.pass },
    })
}

function getTransporter() {
    if (!transporterPromise) {
        transporterPromise = createTransporter().catch((error) => {
            transporterPromise = null
            throw error
        })
    }
    return transporterPromise
}

async function sendMail({ to, subject, text }) {
    const transporter = await getTransporter()
    const info = await transporter.sendMail({ from: mail.from, to, subject, text })

    const previewUrl = nodemailer.getTestMessageUrl(info)
    if (previewUrl) {
        console.info(`Aperçu du mail envoyé à ${to} : ${previewUrl}`)
    }
    return info
}

module.exports = { sendMail }
