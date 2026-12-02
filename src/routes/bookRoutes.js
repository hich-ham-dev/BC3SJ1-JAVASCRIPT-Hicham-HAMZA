const { Router } = require('express')
const bookController = require('../controllers/bookController')

const router = Router()

router.get('/', bookController.list)
router.get('/:id', bookController.show)
router.post('/', bookController.create)
router.put('/:id', bookController.update)
router.delete('/:id', bookController.remove)

module.exports = router
