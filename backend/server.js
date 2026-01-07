const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { requestLogger, notFound, errorHandler } = require('./middlewares/errorMiddleware');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const repairRoutes = require('./routes/repairRoutes');

const app = express();

// --- MIDDLEWARES HỆ THỐNG ---
app.use(cors());
app.use(express.json());
app.use(requestLogger); // Ghi log request vào terminal

// --- ĐỊNH TUYẾN (ROUTES) ---
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/repairs', repairRoutes);

// --- XỬ LÝ LỖI TẬP TRUNG ---
app.use(notFound);      // Bắt lỗi 404
app.use(errorHandler);  // Bắt lỗi hệ thống 500

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server đang chạy tại: http://localhost:${PORT}`);
});