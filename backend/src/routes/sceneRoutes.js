const express = require('express');
const router = express.Router();
const controller = require('../controllers/sceneController');

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.delete);
router.patch('/:id/status', controller.updateStatus);
router.patch('/:id/requirement', controller.updateRequirement);

module.exports = router;
