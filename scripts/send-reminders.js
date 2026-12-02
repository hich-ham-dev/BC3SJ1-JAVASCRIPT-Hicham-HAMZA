const { runReminders } = require('../src/jobs/reminderJob')
const pool = require('../src/db/pool')

runReminders()
    .catch((error) => {
        console.error(error)
        process.exitCode = 1
    })
    .finally(() => pool.end())
