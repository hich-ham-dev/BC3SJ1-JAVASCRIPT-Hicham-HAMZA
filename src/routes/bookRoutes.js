const { Router } = require('express')
const bookController = require('../controllers/bookController')
const { authenticateToken, isAdmin } = require('../middlewares/auth')

const router = Router()

router.get('/', bookController.list)
router.get('/:id', bookController.show)
router.post('/', authenticateToken, isAdmin, bookController.create)
router.put('/:id', authenticateToken, isAdmin, bookController.update)
router.delete('/:id', authenticateToken, isAdmin, bookController.remove)

module.exports = router
