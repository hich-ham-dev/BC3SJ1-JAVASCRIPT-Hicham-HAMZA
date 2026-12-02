const loanRepository = require('../repositories/loanRepository')
const { sendMail } = require('../mail/mailer')

const DAYS_BEFORE_DUE = 3
const OVERDUE_INTERVAL_DAYS = 7

const REMINDER_TYPE = Object.freeze({
    DUE_SOON: 'due_soon',
    OVERDUE: 'overdue',
})

function getReminderType(daysLeft) {
    if (daysLeft === DAYS_BEFORE_DUE) {
        return REMINDER_TYPE.DUE_SOON
    }
    const overdueDays = -daysLeft
    if (overdueDays > 0 && (overdueDays - 1) % OVERDUE_INTERVAL_DAYS === 0) {
        return REMINDER_TYPE.OVERDUE
    }
    return null
}

function formatDate(isoDate) {
    return isoDate.split('-').reverse().join('/')
}

function buildReminderEmail(loan, type) {
    const title = loan.book.title.trim()
    const dueDate = formatDate(loan.dueDate)

    if (type === REMINDER_TYPE.DUE_SOON) {
        return {
            to: loan.user.email,
            subject: `Rappel : « ${title} » est à rendre dans ${DAYS_BEFORE_DUE} jours`,
            text: `Bonjour ${loan.user.firstName},\n\nLe livre « ${title} » est à rendre au plus tard le ${dueDate}.\n\nPensez à signaler son retour depuis la page « Mes emprunts ».\n\nLa bibliothèque`,
        }
    }

    return {
        to: loan.user.email,
        subject: `Retard : « ${title} » devait être rendu le ${dueDate}`,
        text: `Bonjour ${loan.user.firstName},\n\nLe livre « ${title} » devait être rendu le ${dueDate} : il est en retard de ${-loan.daysLeft} jour(s).\n\nMerci de le rapporter au plus vite et de signaler son retour depuis la page « Mes emprunts ».\n\nLa bibliothèque`,
    }
}

async function sendDueReminders() {
    const loans = await loanRepository.findActiveWithUserAndBook()
    const report = { sent: 0, failed: 0 }

    for (const loan of loans) {
        const type = getReminderType(loan.daysLeft)
        if (!type) {
            continue
        }

        try {
            await sendMail(buildReminderEmail(loan, type))
            report.sent++
        } catch (error) {
            report.failed++
            console.error(`Échec du rappel pour l'emprunt ${loan.id} :`, error.message)
        }
    }

    return report
}

module.exports = { REMINDER_TYPE, getReminderType, buildReminderEmail, sendDueReminders }
