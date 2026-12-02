const withTransaction = require('../db/transaction')
const loanRepository = require('../repositories/loanRepository')
const bookRepository = require('../repositories/bookRepository')
const BOOK_STATUS = require('../constants/bookStatus')
const HttpError = require('../utils/HttpError')
const { requireId } = require('../utils/validation')

const LOAN_DURATION_DAYS = 30

function withStatus(loan) {
    let status = 'en cours'
    if (loan.returnedAt) {
        status = 'rendu'
    } else if (loan.isOverdue) {
        status = 'en retard'
    }
    return { ...loan, status }
}

async function borrow(bookId, currentUser) {
    const id = requireId(bookId)

    return withTransaction(async (connection) => {
        const book = await bookRepository.findByIdForUpdate(id, connection)
        if (!book) {
            throw new HttpError(404, 'Livre introuvable')
        }

        if (await loanRepository.findActiveByBookId(id, connection)) {
            throw new HttpError(409, 'Ce livre est déjà emprunté')
        }

        const loanId = await loanRepository.create(
            { userId: currentUser.id, bookId: id, durationDays: LOAN_DURATION_DAYS },
            connection
        )
        await bookRepository.updateStatus(id, BOOK_STATUS.BORROWED, connection)

        return withStatus(await loanRepository.findByIdForUpdate(loanId, connection))
    })
}

async function returnBook(loanId, currentUser) {
    const id = requireId(loanId)

    return withTransaction(async (connection) => {
        const loan = await loanRepository.findByIdForUpdate(id, connection)
        if (!loan) {
            throw new HttpError(404, 'Emprunt introuvable')
        }
        if (loan.userId !== currentUser.id) {
            throw new HttpError(403, 'Accès interdit')
        }
        if (loan.returnedAt) {
            throw new HttpError(409, 'Ce livre a déjà été rendu')
        }

        await loanRepository.markReturned(id, connection)
        await bookRepository.updateStatus(loan.bookId, BOOK_STATUS.AVAILABLE, connection)

        return withStatus(await loanRepository.findByIdForUpdate(id, connection))
    })
}

async function getHistory(currentUser) {
    const loans = await loanRepository.findByUserIdWithBook(currentUser.id)
    return loans.map(withStatus)
}

module.exports = { borrow, returnBook, getHistory }
