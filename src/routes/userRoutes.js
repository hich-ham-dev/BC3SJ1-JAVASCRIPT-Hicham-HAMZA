const { Router } = require('express')
const userController = require('../controllers/userController')
const { authenticateToken, isAdmin } = require('../middlewares/auth')

const router = Router()

router.get('/', authenticateToken, isAdmin, userController.list)
router.get('/user-role', authenticateToken, userController.role)
router.get('/:id', authenticateToken, userController.show)
router.put('/:id', authenticateToken, userController.update)

module.exports = router
