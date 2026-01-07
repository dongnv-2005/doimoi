const db = require('../config/db');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

exports.register = async (req, res, next) => {
    try {
        const { fullname, email, password, phone } = req.body;

        // 1. Kiểm tra thiếu trường dữ liệu
        if (!fullname || !email || !password || !phone) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng nhập đầy đủ Họ tên, Email, Số điện thoại và Mật khẩu!"
            });
        }

        // 2. Kiểm tra email đã tồn tại chưa (FR-01)
        const [existingUser] = await db.execute("SELECT * FROM users WHERE email = ?", [email]);
        if (existingUser.length > 0) {
            return res.status(400).json({
                success: false,
                message: "Email này đã được đăng ký!"
            });
        }

        // 3. Mã hóa mật khẩu và lưu vào DB
        const hashedPassword = await bcrypt.hash(password, 10);
        await db.execute(
            "INSERT INTO users (fullname, email, phone, password) VALUES (?, ?, ?, ?)",
            [fullname, email, phone, hashedPassword]
        );

        res.status(201).json({ success: true, message: "Đăng ký thành công!" });
    } catch (error) {
        next(error);
    }
};
exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // 1. Chỉ tìm người dùng theo Email
        const [users] = await db.execute("SELECT * FROM users WHERE email = ?", [email]);

        // Nếu không tìm thấy email trong hệ thống
        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Sai email hoặc mật khẩu"
            });
        }

        const user = users[0];

        // 2. Sử dụng bcrypt.compare để so khớp mật khẩu thô với mã Hash trong DB
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Sai email hoặc mật khẩu"
            });
        }

        // 3. Nếu khớp, tạo token JWT (giữ nguyên logic của bạn)
        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.status(200).json({
            message: "Đăng nhập thành công",
            success: true,
            token,
            user: { id: user.id, fullname: user.fullname, role: user.role }
        });

    } catch (error) {
        next(error);
    }
};
exports.getAllUsers = async (req, res, next) => {
    try {
        const adminId = req.user.id;
        // Lấy tham số phân trang, mặc định limit là 10
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;

        // 1. Đếm tổng số người dùng (trừ bản thân admin)
        const [countRows] = await db.execute(
            "SELECT COUNT(*) as total FROM users WHERE id != ?",
            [adminId]
        );
        const totalCount = countRows[0].total;

        // 2. Lấy dữ liệu người dùng theo trang
        const sql = `
            SELECT id, fullname, email, phone, role, created_at 
            FROM users 
            WHERE id != ? 
            ORDER BY created_at DESC 
            LIMIT ${limit} OFFSET ${offset}
        `;
        const [users] = await db.execute(sql, [adminId]);

        res.status(200).json({
            success: true,
            data: users,
            totalCount
        });
    } catch (error) { next(error); }
};

// Hàm cập nhật vai trò (Role) người dùng
exports.updateUserRole = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { role } = req.body;
        await db.execute("UPDATE users SET role = ? WHERE id = ?", [role, id]);
        res.status(200).json({ success: true, message: "Cập nhật quyền thành công!" });
    } catch (error) { next(error); }
};