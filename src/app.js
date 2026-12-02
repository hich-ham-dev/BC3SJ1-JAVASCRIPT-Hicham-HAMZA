const path = require('path')
const express = require('express')
const cookieParser = require('cookie-parser')

const securityHeaders = require('./middlewares/securityHeaders')
const corsPolicy = require('./middlewares/corsPolicy')
const csrfProtection = require('./middlewares/csrfProtection')
const { apiLimiter } = require('./middlewares/rateLimits')
const errorHandler = require('./middlewares/errorHandler')
const HttpError = require('./utils/HttpError')
const authRoutes = require('./routes/authRoutes')
const bookRoutes = require('./routes/bookRoutes')
const userRoutes = require('./routes/userRoutes')
const statisticsRoutes = require('./routes/statisticsRoutes')
const loanRoutes = require('./routes/loanRoutes')

const app = express()
const publicDir = path.join(__dirname, '../webpub')

app.use(securityHeaders)
app.use(corsPolicy)
app.use('/api', apiLimiter)
app.use(express.json({ limit: '20kb' }))
app.use(cookieParser())
app.use('/api', csrfProtection)

app.use('/api', authRoutes)
app.use('/api/books', bookRoutes)
app.use('/api/users', userRoutes)
app.use('/api/statistics', statisticsRoutes)
app.use('/api/loans', loanRoutes)
app.use('/api', (req, res, next) => next(new HttpError(404, 'Route introuvable')))

app.use(express.static(publicDir))
app.get('/{*splat}', (req, res) => res.sendFile(path.join(publicDir, 'index.html')))

app.use(errorHandler)

module.exports = app
