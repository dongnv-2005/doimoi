// Ghi nhật ký truy cập
exports.requestLogger = (req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
};

// Xử lý khi không tìm thấy trang
exports.notFound = (req, res, next) => {
    const error = new Error(`Đường dẫn không tồn tại - ${req.originalUrl}`);
    res.status(404);
    next(error);
};

// Bộ xử lý lỗi tổng quát
exports.errorHandler = (err, req, res, next) => {
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    res.status(statusCode).json({
        success: false,
        message: err.message,
        stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    });
};