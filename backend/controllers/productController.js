const db = require('../config/db');

// Lấy danh sách sản phẩm (Chỉ hiện đồ chưa bán)
exports.getProducts = async (req, res, next) => {
    try {
        // CẬP NHẬT: Thêm sellerId vào danh sách lấy từ req.query
        let { search, category, minPrice, maxPrice, page, limit, sellerId } = req.query;
        
        const p = parseInt(page) || 1;
        const l = parseInt(limit) || 2;
        const offset = (p - 1) * l;

        let whereClause = "WHERE status_sale = 'available'";
        let params = [];

        // Bây giờ sellerId đã được định nghĩa, logic này sẽ hoạt động
        if (sellerId) {
            whereClause += " AND seller_id = ?";
            params.push(sellerId);
        }

        if (search) { whereClause += " AND title LIKE ?"; params.push(`%${search}%`); }
        if (category) { whereClause += " AND category_id = ?"; params.push(category); }
        if (minPrice) { whereClause += " AND price >= ?"; params.push(Number(minPrice)); }
        if (maxPrice) { whereClause += " AND price <= ?"; params.push(Number(maxPrice)); }

        const countSql = `SELECT COUNT(*) as total FROM products ${whereClause}`;
        const [countRows] = await db.execute(countSql, params);

        const dataSql = `SELECT * FROM products ${whereClause} LIMIT ${l} OFFSET ${offset}`;
        const [products] = await db.execute(dataSql, params);

        res.status(200).json({ success: true, data: products, totalCount: countRows[0].total });
    } catch (error) { 
        console.error("Lỗi Controller:", error);
        next(error); 
    }
};

// Đăng bán sản phẩm mới
exports.createProduct = async (req, res, next) => {
    try {
        const { title, price, category_id, status_condition, description, seller_id } = req.body;
        
        const sql = `
            INSERT INTO products (title, price, category_id, status_condition, description, seller_id) 
            VALUES (?, ?, ?, ?, ?, ?)
        `;
        await db.execute(sql, [title, price, category_id, status_condition, description, seller_id]);

        res.status(201).json({ success: true, message: "Đăng bán thành công!" });
    } catch (error) { 
        next(error); 
    }
};

exports.getProductById = async (req, res, next) => {
    try {
        const { id } = req.params;
        // Kết nối bảng products và users để lấy tên người bán
        const sql = `
            SELECT p.*, u.fullname as seller_name, u.email as seller_email 
            FROM products p 
            JOIN users u ON p.seller_id = u.id 
            WHERE p.id = ?
        `;
        const [rows] = await db.execute(sql, [id]);

        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: "Không tìm thấy sản phẩm" });
        }

        res.status(200).json({ success: true, data: rows[0] });
    } catch (error) { next(error); }
};