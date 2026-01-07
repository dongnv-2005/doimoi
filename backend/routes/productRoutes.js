const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

// Import đúng hàm protect từ Object middleware
const { protect } = require('../middlewares/authMiddleware');

// Route công khai: Xem danh sách sản phẩm
router.get('/', productController.getProducts);

// Route bảo mật: Đăng bán sản phẩm (Bắt buộc qua protect)
router.post('/', protect, productController.createProduct);

router.get('/:id', productController.getProductById);

module.exports = router;