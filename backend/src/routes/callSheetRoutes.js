const express = require('express');
const router = express.Router();
const controller = require('../controllers/callSheetController');

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.delete);
router.post('/:id/publish', controller.publish);

module.exports = router;
