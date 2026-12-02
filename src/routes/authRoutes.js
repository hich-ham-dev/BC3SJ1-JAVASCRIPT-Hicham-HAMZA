const { Router } = require('express')
const authController = require('../controllers/authController')
const { authenticateToken } = require('../middlewares/auth')

const router = Router()

router.post('/users/register', authController.register)
router.post('/users/login', authController.login)
router.post('/logout', authController.logout)
router.get('/session', authenticateToken, authController.session)

module.exports = router
