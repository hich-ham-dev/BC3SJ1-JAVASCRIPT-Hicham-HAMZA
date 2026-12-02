const mysql = require('mysql2/promise')
const { db } = require('../config/env')

const pool = mysql.createPool({
    ...db,
    waitForConnections: true,
    connectionLimit: 10,
    dateStrings: ['DATE'],
})

module.exports = pool
