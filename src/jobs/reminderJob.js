const cron = require('node-cron')
const { reminders } = require('../config/env')
const reminderService = require('../services/reminderService')

async function runReminders() {
    const report = await reminderService.sendDueReminders()
    console.info(`Rappels d'emprunt : ${report.sent} envoyé(s), ${report.failed} échec(s)`)
    return report
}

function startReminderJob() {
    cron.schedule(
        reminders.cron,
        () => runReminders().catch(error => console.error('Tâche de rappels en échec :', error.message)),
        { timezone: reminders.timezone }
    )
    console.info(`Rappels d'emprunt planifiés (${reminders.cron}, ${reminders.timezone})`)
}

module.exports = { startReminderJob, runReminders }
