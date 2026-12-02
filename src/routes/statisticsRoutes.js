const { Router } = require('express')
const statisticsController = require('../controllers/statisticsController')

const router = Router()

router.get('/', statisticsController.show)

module.exports = router
