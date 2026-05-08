const express = require('express');
const router  = express.Router();
const {
  getItems, getItem, createItem, updateItem, toggleItem, deleteItem,
} = require('../controllers/itemController');
const { protect } = require('../middleware/auth');
const upload      = require('../middleware/upload');

router.get('/',    getItems);
router.get('/:id', getItem);
router.post('/',             protect, upload.single('image'), createItem);
router.put('/:id',           protect, upload.single('image'), updateItem);
router.patch('/:id/toggle',  protect, toggleItem);
router.delete('/:id',        protect, deleteItem);

module.exports = router;
