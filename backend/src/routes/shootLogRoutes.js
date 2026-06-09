const express = require('express');
const router = express.Router();
const controller = require('../controllers/shootLogController');

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.delete);
router.post('/:id/takes', controller.addTake);
router.patch('/:id/takes', controller.updateTake);
router.patch('/:id/best-take', controller.setBestTake);
router.patch('/:id/progress', controller.updateProgress);

module.exports = router;
