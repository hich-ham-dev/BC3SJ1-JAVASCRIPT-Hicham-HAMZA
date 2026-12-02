jest.mock('../../src/repositories/loanRepository', () => ({
    findActiveWithUserAndBook: jest.fn(),
}))
jest.mock('../../src/mail/mailer', () => ({
    sendMail: jest.fn(),
}))

const loanRepository = require('../../src/repositories/loanRepository')
const { sendMail } = require('../../src/mail/mailer')
const { REMINDER_TYPE, getReminderType, buildReminderEmail, sendDueReminders } = require('../../src/services/reminderService')

function activeLoan(id, daysLeft, email = `user${id}@example.com`) {
    return {
        id,
        dueDate: '2026-12-05',
        daysLeft,
        user: { firstName: 'Marc', email },
        book: { title: ' PHP et MySQL ' },
    }
}

describe('getReminderType', () => {
    test('rappel d\'échéance 3 jours avant la date de retour', () => {
        expect(getReminderType(3)).toBe(REMINDER_TYPE.DUE_SOON)
    })

    test.each([30, 10, 4, 2, 1, 0])('aucun rappel à J-%i', (daysLeft) => {
        expect(getReminderType(daysLeft)).toBeNull()
    })

    test.each([-1, -8, -15, -22, -29])('rappel de retard après %i jour(s) : 1er jour puis chaque semaine', (daysLeft) => {
        expect(getReminderType(daysLeft)).toBe(REMINDER_TYPE.OVERDUE)
    })

    test.each([-2, -3, -6, -7, -9, -14, -16])('aucun rappel de retard après %i jour(s)', (daysLeft) => {
        expect(getReminderType(daysLeft)).toBeNull()
    })
})

describe('buildReminderEmail', () => {
    test('email d\'échéance : destinataire, titre nettoyé et date de retour', () => {
        const email = buildReminderEmail(activeLoan(1, 3, 'marc@lord.com'), REMINDER_TYPE.DUE_SOON)

        expect(email.to).toBe('marc@lord.com')
        expect(email.subject).toBe('Rappel : « PHP et MySQL » est à rendre dans 3 jours')
        expect(email.text).toContain('Bonjour Marc')
        expect(email.text).toContain('au plus tard le 05/12/2026')
    })

    test('email de retard : indique le nombre de jours de retard', () => {
        const email = buildReminderEmail(activeLoan(1, -8, 'marc@lord.com'), REMINDER_TYPE.OVERDUE)

        expect(email.subject).toBe('Retard : « PHP et MySQL » devait être rendu le 05/12/2026')
        expect(email.text).toContain('en retard de 8 jour(s)')
    })
})

describe('sendDueReminders', () => {
    test('n\'envoie un email qu\'aux emprunts concernés aujourd\'hui', async () => {
        loanRepository.findActiveWithUserAndBook.mockResolvedValue([
            activeLoan(1, 3, 'echeance@example.com'),
            activeLoan(2, 10),
            activeLoan(3, -1, 'retard@example.com'),
            activeLoan(4, -2),
            activeLoan(5, -8, 'retard-hebdo@example.com'),
        ])
        sendMail.mockResolvedValue({})

        const report = await sendDueReminders()

        expect(report).toEqual({ sent: 3, failed: 0 })
        expect(sendMail.mock.calls.map(([email]) => email.to)).toEqual([
            'echeance@example.com',
            'retard@example.com',
            'retard-hebdo@example.com',
        ])
        expect(sendMail.mock.calls[0][0].subject).toMatch(/^Rappel/)
        expect(sendMail.mock.calls[1][0].subject).toMatch(/^Retard/)
    })

    test('n\'envoie rien quand aucun emprunt n\'est concerné', async () => {
        loanRepository.findActiveWithUserAndBook.mockResolvedValue([activeLoan(1, 10), activeLoan(2, -3)])

        await expect(sendDueReminders()).resolves.toEqual({ sent: 0, failed: 0 })
        expect(sendMail).not.toHaveBeenCalled()
    })

    test('un échec d\'envoi est compté sans bloquer les rappels suivants', async () => {
        jest.spyOn(console, 'error').mockImplementation(() => {})
        loanRepository.findActiveWithUserAndBook.mockResolvedValue([activeLoan(1, 3), activeLoan(2, -1)])
        sendMail
            .mockRejectedValueOnce(new Error('SMTP indisponible'))
            .mockResolvedValueOnce({})

        const report = await sendDueReminders()

        expect(report).toEqual({ sent: 1, failed: 1 })
        expect(sendMail).toHaveBeenCalledTimes(2)
        console.error.mockRestore()
    })
})
