const cors = require('cors')
const { corsOrigins } = require('../config/env')

const corsPolicy = cors({
    origin: corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type'],
    maxAge: 600,
})

module.exports = corsPolicy
