const jwt = require('jsonwebtoken');

// Middleware bảo vệ các route cần đăng nhập
exports.protect = (req, res, next) => {
    let token = req.headers.authorization;

    if (token && token.startsWith('Bearer')) {
        try {
            // Lấy token sau chữ 'Bearer '
            const decoded = jwt.verify(token.split(' ')[1], process.env.JWT_SECRET);
            
            // Gán thông tin đã giải mã (id, role) vào req.user
            req.user = decoded; 
            next();
        } catch (error) {
            res.status(401).json({ success: false, message: 'Phiên đăng nhập không hợp lệ!' });
        }
    } else {
        res.status(401).json({ success: false, message: 'Vui lòng đăng nhập để tiếp tục!' });
    }
};

// Middleware kiểm tra quyền Admin
exports.isAdmin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ success: false, message: 'Quyền truy cập bị từ chối. Chỉ dành cho Admin!' });
    }
};