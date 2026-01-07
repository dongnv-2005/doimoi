-- Thêm người dùng (1 Admin, 2 Users)
INSERT INTO users (fullname, email, password, role) VALUES 
('Nguyễn Văn Admin', 'admin@gmail.com', 'admin_secure_pass', 'admin'),
('Trần Thị Sinh Viên', 'sv1@gmail.com', 'password123', 'user'),
('Lê Văn Học', 'sv2@gmail.com', 'password123', 'user');

-- Thêm danh mục
INSERT INTO categories (name) VALUES 
('Laptop'),
('Điện thoại'),
('Máy tính bảng'),
('Linh kiện & Phụ kiện');

-- Thêm sản phẩm mẫu
INSERT INTO products (seller_id, category_id, title, description, price, status_condition, status_sale, image_url) VALUES 
(2, 1, 'Dell Latitude E7470', 'Máy dùng mượt, đã nâng cấp RAM 16GB, phù hợp lập trình', 5200000, 'Cũ (90%)', 'available', 'dell_7470.jpg'),
(2, 2, 'iPhone 12 128GB', 'Máy màu xanh, pin còn 88%, chưa sửa chữa', 8500000, 'Cũ (95%)', 'available', 'iphone12.jpg'),
(3, 4, 'Bàn phím cơ DareU EK87', 'Blue switch, ít dùng nên còn rất mới', 450000, 'Như mới', 'available', 'dareu_ek87.jpg'),
(3, 1, 'Macbook Pro 2017', 'Bị cấn nhẹ ở góc, mọi chức năng bình thường', 9000000, 'Cũ (80%)', 'sold', 'macbook_2017.jpg');

-- Thêm yêu cầu sửa chữa mẫu
INSERT INTO repair_requests (user_id, device_type, issue_description, contact_phone, status, created_at) 
VALUES 
-- 1. Yêu cầu mới (Chờ duyệt)
(2, 'Laptop Dell Latitude E7470', 'Màn hình bị sọc ngang và nhấp nháy liên tục khi sử dụng lâu.', '0901234567', 'pending', '2026-01-05 08:30:00'),

-- 2. Yêu cầu đang xử lý
(3, 'iPhone 11 Pro Max', 'Pin bị chai, chỉ sử dụng được 2 tiếng là sập nguồn. Cần thay pin mới.', '0988776655', 'processing', '2026-01-06 10:15:00'),

-- 3. Yêu cầu đã hoàn thành
(2, 'iPad Air 4', 'Loa ngoài bị rè khi mở âm lượng trên 50%.', '0901234567', 'completed', '2026-01-01 14:00:00'),

-- 4. Yêu cầu bị hủy (do không có linh kiện hoặc khách không sửa)
(4, 'MacBook Pro M1 2020', 'Bàn phím bị kẹt phím Space và không gõ được chữ A.', '0911223344', 'cancelled', '2026-01-04 09:00:00'),

-- 5. Yêu cầu mới khác
(5, 'Tai nghe Sony WH-1000XM4', 'Đệm tai bị bong tróc da, cần thay đệm mới.', '0977665544', 'pending', '2026-01-07 11:00:00');