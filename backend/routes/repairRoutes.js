const express = require('express');
const router = express.Router();
const repairController = require('../controllers/repairController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/', protect, repairController.createRepairRequest);
router.get('/', protect, repairController.getRepairs);

module.exports = router;