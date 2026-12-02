const { Router } = require('express')
const loanController = require('../controllers/loanController')
const { authenticateToken } = require('../middlewares/auth')

const router = Router()

router.use(authenticateToken)

router.post('/', loanController.borrow)
router.get('/me', loanController.history)
router.post('/:id/return', loanController.returnBook)

module.exports = router
