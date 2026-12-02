const { Router } = require('express')
const authController = require('../controllers/authController')
const { authenticateToken } = require('../middlewares/auth')
const { loginLimiter, registerLimiter } = require('../middlewares/rateLimits')

const router = Router()

router.post('/users/register', registerLimiter, authController.register)
router.post('/users/login', loginLimiter, authController.login)
router.post('/logout', authController.logout)
router.get('/session', authenticateToken, authController.session)

module.exports = router
