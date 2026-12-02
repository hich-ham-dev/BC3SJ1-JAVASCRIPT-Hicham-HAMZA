const mysql = require('mysql2')
const { db: dbConfig } = require('../src/config/env')

const db = mysql.createConnection(dbConfig)

db.connect((err) => {
    if (err) {
        throw err
    }
})

module.exports = db
