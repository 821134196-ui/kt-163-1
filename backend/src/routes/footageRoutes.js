const express = require('express');
const router = express.Router();
const controller = require('../controllers/footageController');

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.delete);
router.post('/:id/reviews', controller.addReviewNote);
router.patch('/:id/status', controller.updateStatus);

module.exports = router;
