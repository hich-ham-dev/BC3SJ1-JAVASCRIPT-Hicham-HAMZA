jest.mock('../../src/db/transaction', () => jest.fn(callback => callback('connection')))
jest.mock('../../src/repositories/loanRepository', () => ({
    findByIdForUpdate: jest.fn(),
    findActiveByBookId: jest.fn(),
    findByUserIdWithBook: jest.fn(),
    create: jest.fn(),
    markReturned: jest.fn(),
}))
jest.mock('../../src/repositories/bookRepository', () => ({
    findByIdForUpdate: jest.fn(),
    updateStatus: jest.fn(),
}))

const withTransaction = require('../../src/db/transaction')
const loanRepository = require('../../src/repositories/loanRepository')
const bookRepository = require('../../src/repositories/bookRepository')
const loanService = require('../../src/services/loanService')

const marc = { id: 2, role: 'utilisateur' }
const john = { id: 1, role: 'admin' }
const book = { id: 4, title: 'PHP et MySQL', status: 'disponible' }
const activeLoan = { id: 10, userId: marc.id, bookId: book.id, borrowedAt: '2026-12-02', dueDate: '2027-01-01', returnedAt: null }

describe('loanService.borrow', () => {
    test('crée un emprunt de 30 jours et passe le livre en "emprunté"', async () => {
        bookRepository.findByIdForUpdate.mockResolvedValue(book)
        loanRepository.findActiveByBookId.mockResolvedValue(null)
        loanRepository.create.mockResolvedValue(activeLoan.id)
        loanRepository.findByIdForUpdate.mockResolvedValue(activeLoan)

        const loan = await loanService.borrow(book.id, marc)

        expect(loanRepository.create).toHaveBeenCalledWith(
            { userId: marc.id, bookId: book.id, durationDays: 30 },
            'connection'
        )
        expect(bookRepository.updateStatus).toHaveBeenCalledWith(book.id, 'emprunté', 'connection')
        expect(loan).toEqual({ ...activeLoan, status: 'en cours' })
    })

    test('accepte un identifiant de livre envoyé sous forme de texte', async () => {
        bookRepository.findByIdForUpdate.mockResolvedValue(book)
        loanRepository.findActiveByBookId.mockResolvedValue(null)
        loanRepository.create.mockResolvedValue(activeLoan.id)
        loanRepository.findByIdForUpdate.mockResolvedValue(activeLoan)

        await loanService.borrow('4', marc)

        expect(bookRepository.findByIdForUpdate).toHaveBeenCalledWith(4, 'connection')
    })

    test('refuse un livre inexistant (404) sans créer d\'emprunt', async () => {
        bookRepository.findByIdForUpdate.mockResolvedValue(null)

        await expect(loanService.borrow(999, marc)).rejects.toMatchObject({ status: 404, message: 'Livre introuvable' })
        expect(loanRepository.create).not.toHaveBeenCalled()
        expect(bookRepository.updateStatus).not.toHaveBeenCalled()
    })

    test('refuse un livre déjà emprunté (409) sans créer d\'emprunt', async () => {
        bookRepository.findByIdForUpdate.mockResolvedValue({ ...book, status: 'emprunté' })
        loanRepository.findActiveByBookId.mockResolvedValue(activeLoan)

        await expect(loanService.borrow(book.id, john)).rejects.toMatchObject({ status: 409, message: 'Ce livre est déjà emprunté' })
        expect(loanRepository.create).not.toHaveBeenCalled()
        expect(bookRepository.updateStatus).not.toHaveBeenCalled()
    })

    test.each([undefined, 'abc', 0, -3, 1.5])('refuse l\'identifiant invalide %p (400) sans ouvrir de transaction', async (bookId) => {
        await expect(loanService.borrow(bookId, marc)).rejects.toMatchObject({ status: 400 })
        expect(withTransaction).not.toHaveBeenCalled()
    })

    test('verrouille le livre avant de vérifier sa disponibilité', async () => {
        const calls = []
        bookRepository.findByIdForUpdate.mockImplementation(async () => { calls.push('lock'); return book })
        loanRepository.findActiveByBookId.mockImplementation(async () => { calls.push('check'); return null })
        loanRepository.create.mockResolvedValue(activeLoan.id)
        loanRepository.findByIdForUpdate.mockResolvedValue(activeLoan)

        await loanService.borrow(book.id, marc)

        expect(calls).toEqual(['lock', 'check'])
    })
})

describe('loanService.returnBook', () => {
    test('enregistre le retour et remet le livre "disponible"', async () => {
        loanRepository.findByIdForUpdate
            .mockResolvedValueOnce(activeLoan)
            .mockResolvedValueOnce({ ...activeLoan, returnedAt: '2026-12-10' })

        const loan = await loanService.returnBook(activeLoan.id, marc)

        expect(loanRepository.markReturned).toHaveBeenCalledWith(activeLoan.id, 'connection')
        expect(bookRepository.updateStatus).toHaveBeenCalledWith(book.id, 'disponible', 'connection')
        expect(loan.status).toBe('rendu')
    })

    test('refuse un emprunt inexistant (404)', async () => {
        loanRepository.findByIdForUpdate.mockResolvedValue(null)

        await expect(loanService.returnBook(999, marc)).rejects.toMatchObject({ status: 404 })
        expect(loanRepository.markReturned).not.toHaveBeenCalled()
    })

    test('refuse de rendre l\'emprunt d\'un autre utilisateur (403), même admin', async () => {
        loanRepository.findByIdForUpdate.mockResolvedValue(activeLoan)

        await expect(loanService.returnBook(activeLoan.id, john)).rejects.toMatchObject({ status: 403 })
        expect(loanRepository.markReturned).not.toHaveBeenCalled()
        expect(bookRepository.updateStatus).not.toHaveBeenCalled()
    })

    test('refuse un emprunt déjà rendu (409)', async () => {
        loanRepository.findByIdForUpdate.mockResolvedValue({ ...activeLoan, returnedAt: '2026-12-05' })

        await expect(loanService.returnBook(activeLoan.id, marc)).rejects.toMatchObject({ status: 409, message: 'Ce livre a déjà été rendu' })
        expect(loanRepository.markReturned).not.toHaveBeenCalled()
    })

    test('refuse un identifiant d\'emprunt invalide (400)', async () => {
        await expect(loanService.returnBook('abc', marc)).rejects.toMatchObject({ status: 400 })
        expect(withTransaction).not.toHaveBeenCalled()
    })
})

describe('loanService.getHistory', () => {
    test('renvoie l\'historique de l\'utilisateur connecté avec un statut calculé', async () => {
        loanRepository.findByUserIdWithBook.mockResolvedValue([
            { id: 1, returnedAt: null, isOverdue: false },
            { id: 2, returnedAt: null, isOverdue: true },
            { id: 3, returnedAt: '2026-11-20', isOverdue: false },
        ])

        const history = await loanService.getHistory(marc)

        expect(loanRepository.findByUserIdWithBook).toHaveBeenCalledWith(marc.id)
        expect(history.map(loan => loan.status)).toEqual(['en cours', 'en retard', 'rendu'])
    })

    test('renvoie une liste vide si l\'utilisateur n\'a jamais emprunté', async () => {
        loanRepository.findByUserIdWithBook.mockResolvedValue([])

        await expect(loanService.getHistory(john)).resolves.toEqual([])
    })
})
