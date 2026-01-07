const db = require('../config/db');

// Người dùng gửi yêu cầu sửa chữa
exports.createRepairRequest = async (req, res, next) => {
    try {
        const { device_type, issue_description, contact_phone } = req.body;
        const user_id = req.user.id; // Lấy từ token đã giải mã

        const sql = "INSERT INTO repair_requests (user_id, device_type, issue_description, contact_phone) VALUES (?, ?, ?, ?)";
        await db.execute(sql, [user_id, device_type, issue_description, contact_phone]);

        res.status(201).json({ success: true, message: "Yêu cầu đã được ghi nhận!" });
    } catch (error) { next(error); }
};
// Admin lấy toàn bộ danh sách yêu cầu
exports.getRepairs = async (req, res, next) => {
    try {
        // Join với bảng users để lấy tên người gửi
        let sql = `
            SELECT r.*, u.fullname 
            FROM repair_requests r 
            JOIN users u ON r.user_id = u.id
        `;
        let params = [];

        if (req.user.role !== 'admin') {
            sql += " WHERE r.user_id = ?";
            params.push(req.user.id);
        }
        
        sql += " ORDER BY r.created_at DESC";
        const [rows] = await db.execute(sql, params);
        res.status(200).json({ success: true, data: rows });
    } catch (error) { next(error); }
};