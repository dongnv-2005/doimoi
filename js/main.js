/**
 * InnovationHubTech - Toàn bộ Logic Frontend
 * Bao gồm: Trang chủ, Xác thực, Phân trang và Bảng điều khiển
 */

// --- 1. CẤU HÌNH & BIẾN TOÀN CỤC ---
let currentPage = 1;
const itemsPerPage = 6; // Số lượng sản phẩm mỗi trang
let isLogin = true;     // Trạng thái giao diện Auth
let userCurrentPage = 1;
const usersPerPage = 10;

// --- 2. LOGIC TRANG CHỦ (HIỂN THỊ & LỌC) ---

/**
 * Lấy dữ liệu từ API và hiển thị sản phẩm lên trang chủ (FR-05, FR-06)
 */
async function renderProducts() {
    const grid = document.getElementById('productGrid');
    const paginationEl = document.getElementById('pagination');
    if (!grid) return;

    grid.innerHTML = `<p style="grid-column: 1/-1; text-align: center;">Đang tải sản phẩm...</p>`;

    const keyword = document.getElementById('searchInput')?.value || '';
    const category = document.getElementById('categoryFilter')?.value || '';
    const priceRange = document.getElementById('priceFilter')?.value || '';

    let minPrice = '', maxPrice = '';
    if (priceRange) {
        const parts = priceRange.split('-');
        minPrice = parts[0];
        maxPrice = parts[1] || '';
    }

    try {
        const result = await API.products.getAll(keyword, category, minPrice, maxPrice, currentPage, itemsPerPage);
        const products = result.data || [];
        const totalCount = result.totalCount || 0;

        if (products.length > 0) {
            grid.innerHTML = products.map(p => `
                <div class="product-card">
                    <img src="/images/thiet-bi.png" class="product-img" alt="Device">
                    <div class="product-info">
                        <span class="status-badge">${p.status_condition || 'Đồ cũ'}</span>
                        <h4 class="product-title">${p.title}</h4>
                        <p class="product-desc">${p.description || 'Không có mô tả chi tiết.'}</p>
                        <p class="product-price">${new Intl.NumberFormat('vi-VN').format(p.price)} đ</p>
                        <button class="btn-detail" onclick="location.href='detail.html?id=${p.id}'">Xem chi tiết</button>
                    </div>
                </div>
            `).join('');
        } else {
            grid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; padding: 50px;">Không tìm thấy thiết bị phù hợp.</p>`;
        }
        renderPagination(totalCount);
    } catch (error) {
        console.error("Lỗi render sản phẩm:", error);
        grid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: red;">Lỗi kết nối Server!</p>`;
    }
}

function renderPagination(totalCount) {
    const paginationEl = document.getElementById('pagination');
    if (!paginationEl) return;

    const totalPages = Math.ceil(totalCount / itemsPerPage);
    if (totalPages <= 1) { paginationEl.innerHTML = ""; return; }

    let buttons = "";
    for (let i = 1; i <= totalPages; i++) {
        buttons += `<button class="${i === currentPage ? 'active' : ''}" onclick="changePage(${i})">${i}</button>`;
    }
    paginationEl.innerHTML = buttons;
}

window.changePage = function (page) {
    currentPage = page;
    renderProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

// --- 3. LOGIC XÁC THỰC (AUTH) ---

/**
 * Chuyển đổi giao diện Đăng nhập/Đăng ký
 */
window.handleToggleAuth = function () {
    isLogin = !isLogin;
    const elements = {
        password: document.getElementById('password'),
        nameGroup: document.getElementById('nameGroup'),
        phoneGroup: document.getElementById('phoneGroup'), // Đảm bảo lấy đúng ID này
        title: document.getElementById('authTitle'),
        subTitle: document.getElementById('authSubTitle'),
        btnText: document.getElementById('btnText'),
        toggleText: document.getElementById('toggleText')
    };

    if (isLogin) {
        // Chế độ ĐĂNG NHẬP
        if (elements.nameGroup) elements.nameGroup.style.display = 'none';
        if (elements.phoneGroup) elements.phoneGroup.style.display = 'none';

        elements.title.innerText = "Chào mừng trở lại!";
        elements.subTitle.innerText = "Vui lòng đăng nhập để tiếp tục";
        elements.btnText.innerText = "Đăng nhập";
        elements.toggleText.innerHTML = `Chưa có tài khoản? <span onclick="handleToggleAuth()" style="color: var(--primary); font-weight: 700; cursor: pointer;">Đăng ký ngay</span>`;
    } else {
        // Chế độ ĐĂNG KÝ (SỬA TẠI ĐÂY)
        if (elements.nameGroup) elements.nameGroup.style.display = 'flex';
        if (elements.phoneGroup) elements.phoneGroup.style.display = 'flex'; // Đổi từ 'none' thành 'flex'

        elements.title.innerText = "Tạo tài khoản mới";
        elements.subTitle.innerText = "Tham gia InnovationHubTech ngay hôm nay";
        elements.btnText.innerText = "Đăng ký tài khoản";
        elements.toggleText.innerHTML = `Đã có tài khoản? <span onclick="handleToggleAuth()" style="color: var(--primary); font-weight: 700; cursor: pointer;">Đăng nhập ngay</span>`;
    }
};
// --- 4. LOGIC DASHBOARD (BẢNG ĐIỀU KHIỂN) ---

/**
 * Khởi tạo Dashboard
 */
function initDashboard() {
    const user = JSON.parse(localStorage.getItem('user'));
    const userNameEl = document.getElementById('userName');

    if (!user) {
        window.location.href = '/views/auth.html'; // Đường dẫn đúng thư mục của bạn
        return;
    }

    if (userNameEl) userNameEl.innerText = `Xin chào, ${user.fullname}`;

    if (user.role === 'admin') {
        document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'block');
    }
    loadSection('products');
}

/**
 * Tải nội dung từng phần của Dashboard
 */
window.loadSection = async function (type) {
    const body = document.getElementById('sectionBody');
    const title = document.getElementById('sectionTitle');
    const currentUser = JSON.parse(localStorage.getItem('user'));

    if (!body || !title) return;

    // --- A. Quản lý trạng thái Active Menu ---
    document.querySelectorAll('.menu-item').forEach(el => el.classList.remove('active'));
    const activeItem = Array.from(document.querySelectorAll('.menu-item'))
        .find(el => el.getAttribute('onclick')?.includes(type));
    if (activeItem) activeItem.classList.add('active');

    body.innerHTML = "<p>Đang tải dữ liệu...</p>";

    try {
        // --- B. Xử lý phần SẢN PHẨM ---
        if (type === 'products') {
            title.innerText = "Sản phẩm của tôi";
            const result = await API.products.getAll('', '', '', '', 1, 100, currentUser.id);
            renderAdminTable(result.data, body);
        }
        // --- C. Xử lý phần NGƯỜI DÙNG (Chỉ dành cho Admin) ---
        else if (type === 'users') {
            if (currentUser?.role !== 'admin') {
                body.innerHTML = "<p>Bạn không có quyền truy cập mục này.</p>";
                return;
            }
            title.innerText = "Quản lý người dùng hệ thống";
            const result = await API.auth.getAllUsers(userCurrentPage, usersPerPage);
            renderUserTable(result.data, body, result.totalCount);
        }
        // --- D. Xử lý phần SỬA CHỮA ---
        else if (type === 'repairs') {
            title.innerText = "Yêu cầu sửa chữa thiết bị";

            let formHtml = currentUser.role !== 'admin' ? `
                <div class="repair-form-container" style="background: #f1f5f9; padding: 25px; border-radius: 12px; margin-bottom: 30px;">
                    <h4 style="margin-bottom: 15px;"><i class="fa-solid fa-wrench"></i> Đăng ký sửa chữa mới</h4>
                    <form id="repairForm" style="display: grid; gap: 12px;">
                        <input type="text" id="deviceType" placeholder="Loại thiết bị" required class="form-control">
                        <input type="tel" id="contactPhone" placeholder="Số điện thoại liên hệ" required class="form-control">
                        <textarea id="issueDesc" placeholder="Mô tả chi tiết lỗi..." required class="form-control" style="min-height: 100px;"></textarea>
                        <button type="submit" class="btn-post" style="width: fit-content;">Gửi yêu cầu ngay</button>
                    </form>
                </div>
            ` : '';

            body.innerHTML = formHtml + "<p>Đang tải danh sách yêu cầu...</p>";
            const result = await API.repairs.getAll();
            renderRepairTable(result.data, body, currentUser.role, formHtml);

            const form = document.getElementById('repairForm');
            if (form) {
                form.onsubmit = async (e) => {
                    e.preventDefault();
                    const payload = {
                        device_type: document.getElementById('deviceType').value,
                        contact_phone: document.getElementById('contactPhone').value,
                        issue_description: document.getElementById('issueDesc').value
                    };
                    const res = await API.repairs.sendRequest(payload);
                    if (res.success) {
                        alert("Gửi yêu cầu thành công!");
                        loadSection('repairs');
                    }
                };
            }
        }
    } catch (error) {
        console.error("Lỗi Dashboard:", error);
        body.innerHTML = "<p>Lỗi kết nối server InnovationHubTech.</p>";
    }
};

/**
 * Vẽ bảng quản lý người dùng chuyên nghiệp
 */
function renderUserTable(users, container, totalCount) {
    if (!users || users.length === 0) {
        container.innerHTML = "<p>Chưa có người dùng nào.</p>";
        return;
    }

    // Tính toán STT bắt đầu dựa trên trang
    const startSTT = (userCurrentPage - 1) * usersPerPage;

    container.innerHTML = `
        <table class="admin-table">
            <thead>
                <tr>
                    <th>STT</th>
                    <th>Họ tên</th>
                    <th>Email / SĐT</th> <th>Vai trò</th>
                    <th>Thao tác</th>
                </tr>
            </thead>
            <tbody>
                ${users.map((u, index) => `
                    <tr>
                        <td>${startSTT + index + 1}</td>
                        <td><strong>${u.fullname}</strong></td>
                        <td>
                            <div>${u.email}</div>
                            <div style="font-size: 0.8rem; color: var(--primary);">${u.phone || 'N/A'}</div>
                        </td>
                        </tr>
                `).join('')}
            </tbody>
        </table>
    `;

    renderUserPagination(totalCount);
}

function renderRepairTable(data, container, role, formHtml) {
    if (!data || data.length === 0) {
        container.innerHTML = formHtml + `<div class="info-empty">Chưa có lịch sử yêu cầu sửa chữa nào.</div>`;
        return;
    }

    container.innerHTML = formHtml + `
        <table class="admin-table">
            <thead>
                <tr>
                    ${role === 'admin' ? '<th>Người gửi</th>' : '<th>STT</th>'}
                    <th>Thiết bị</th>
                    <th>Số điện thoại</th>
                    <th>Mô tả lỗi</th>
                    <th>Trạng thái</th>
                    <th>Ngày gửi</th>
                </tr>
            </thead>
            <tbody>
                ${data.map((r, i) => `
                    <tr>
                        ${role === 'admin' ? `<td><strong>${r.fullname || 'Ẩn danh'}</strong></td>` : `<td>${i + 1}</td>`}
                        <td>${r.device_type}</td>
                        <td>${r.contact_phone}</td>
                        <td title="${r.issue_description}">${r.issue_description.substring(0, 20)}...</td>
                        <td><span class="badge ${r.status}">${r.status.toUpperCase()}</span></td>
                        <td>${new Date(r.created_at).toLocaleDateString('vi-VN')}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function renderUserPagination(totalCount) {
    const pagEl = document.getElementById('userPagination');
    if (!pagEl) return;

    const totalPages = Math.ceil(totalCount / usersPerPage);
    if (totalPages <= 1) return;

    let html = "";
    for (let i = 1; i <= totalPages; i++) {
        html += `<button class="${i === userCurrentPage ? 'active' : ''}" onclick="changeUserPage(${i})">${i}</button>`;
    }
    pagEl.innerHTML = html;
}

window.changeUserPage = function (page) {
    userCurrentPage = page;
    loadSection('users'); // Tải lại trang người dùng
};

window.changeUserRole = async (id, newRole) => {
    if (confirm(`Bạn có chắc muốn đổi quyền người dùng này thành ${newRole}?`)) {
        const res = await API.auth.updateRole(id, newRole);
        if (res.success) {
            alert("Cập nhật thành công!");
            loadSection('users'); // Tải lại bảng
        }
    }
};

function renderAdminTable(data, container) {
    if (!data || data.length === 0) {
        container.innerHTML = `<div class="info-empty">Bạn chưa có sản phẩm nào.</div>`;
        return;
    }

    container.innerHTML = `
        <table class="admin-table">
            <thead>
                <tr><th>Sản phẩm</th><th>Giá</th><th>Trạng thái</th><th>Thao tác</th></tr>
            </thead>
            <tbody>
                ${data.map(item => `
                    <tr>
                        <td><strong>${item.title}</strong></td>
                        <td>${new Intl.NumberFormat('vi-VN').format(item.price)} đ</td>
                        <td><span class="badge ${item.status_sale}">${item.status_sale}</span></td>
                        <td>
                            <button class="btn-sm" onclick="editItem(${item.id})"><i class="fa-solid fa-pen"></i></button>
                            <button class="btn-sm btn-danger" onclick="deleteItem(${item.id})"><i class="fa-solid fa-trash"></i></button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// Các hàm thao tác Dashboard
window.editItem = (id) => alert("Chức năng chỉnh sửa sản phẩm " + id);
window.deleteItem = async (id) => {
    if (confirm("Bạn có chắc muốn xóa sản phẩm này?")) {
        alert("Đã gửi yêu cầu xóa id: " + id);
        // Sau này gọi API.products.delete(id) tại đây
    }
};

window.logout = function () {
    localStorage.clear();
    window.location.href = '/views/auth.html'; // Đồng bộ đường dẫn
};

// --- 5. KHỞI CHẠY HỆ THỐNG ---

document.addEventListener('DOMContentLoaded', () => {
    // 1. Luôn cập nhật Header đầu tiên
    renderHeaderNav();

    // 2. Logic cho Dashboard (Nếu có mainContent)
    if (document.getElementById('mainContent')) {
        initDashboard();
    }

    // 3. Logic cho Trang chủ (Nếu có productGrid)
    if (document.getElementById('productGrid')) {
        renderProducts();

        // Xử lý Form Tìm kiếm
        const searchForm = document.getElementById('searchForm');
        if (searchForm) {
            searchForm.addEventListener('submit', (e) => {
                e.preventDefault();
                currentPage = 1;
                renderProducts();
            });
        }

        // Xử lý bộ lọc trang chủ
        ['categoryFilter', 'priceFilter'].forEach(id => {
            document.getElementById(id)?.addEventListener('change', () => {
                currentPage = 1;
                renderProducts();
            });
        });
    }

    // 4. Logic cho Form Đăng nhập/Đăng ký
    const authForm = document.getElementById('authForm');
    if (authForm) {
        authForm.onsubmit = async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const fullname = document.getElementById('fullname')?.value || '';
            const phone = document.getElementById('phone')?.value || ''; // Lấy dữ liệu SĐT

            try {
                const result = isLogin
                    ? await API.auth.login(email, password)
                    : await API.auth.register(fullname, email, phone, password); // Gửi kèm phone

                if (result.success) {
                    if (result.token) localStorage.setItem('token', result.token);
                    if (result.user) localStorage.setItem('user', JSON.stringify(result.user));
                    alert(isLogin ? "Đăng nhập thành công!" : "Đăng ký thành công!");
                    window.location.href = '/views/index.html';
                } else {
                    alert("Lỗi: " + result.message);
                }
            } catch (err) { alert("Lỗi kết nối Server!"); }
        };
    }

    // 5. Trang Sửa chữa công cộng
    if (document.getElementById('publicRepairForm')) {
        initPublicRepairs();
    }
});

/**
 * Logic dành riêng cho trang Công cộng Repairs.html
 */
function initPublicRepairs() {
    const form = document.getElementById('publicRepairForm');
    const user = JSON.parse(localStorage.getItem('user'));

    // Hiển thị Nav người dùng trên header
    const userNav = document.getElementById('userNav');
    if (userNav) {
        if (user) {
            userNav.innerHTML = `
                <a href="/views/dashboard.html" class="btn-sm"><i class="fa-solid fa-user"></i> ${user.fullname}</a>
                <button onclick="logout()" class="btn-sm btn-danger">Thoát</button>
            `;
        } else {
            userNav.innerHTML = `<a href="/views/auth.html" class="btn-post">Đăng nhập</a>`;
        }
    }

    if (form) {
        form.onsubmit = async (e) => {
            e.preventDefault();

            // Bắt buộc đăng nhập để gửi yêu cầu
            if (!user) {
                alert("Vui lòng đăng nhập để chúng tôi ghi nhận yêu cầu của bạn!");
                window.location.href = '/views/auth.html';
                return;
            }

            const payload = {
                device_type: document.getElementById('p_deviceType').value,
                contact_phone: document.getElementById('p_contactPhone').value,
                issue_description: document.getElementById('p_issueDesc').value
            };

            try {
                const res = await API.repairs.sendRequest(payload);
                if (res.success) {
                    alert("InnovationHubTech đã nhận được yêu cầu. Chúng tôi sẽ gọi cho bạn sớm nhất!");
                    form.reset();
                } else {
                    alert("Lỗi: " + res.message);
                }
            } catch (err) {
                alert("Không thể kết nối máy chủ sửa chữa.");
            }
        };
    }
}

// Cập nhật DOMContentLoaded để khởi chạy trang repairs
document.addEventListener('DOMContentLoaded', () => {
    // ... logic cũ ...

    // Nếu đang ở trang repairs.html
    if (document.getElementById('publicRepairForm')) {
        initPublicRepairs();
    }
});

function renderHeaderNav() {
    const userNav = document.getElementById('userNav');
    const user = JSON.parse(localStorage.getItem('user'));

    if (!userNav) return;

    if (user) {
        // TRƯỜNG HỢP ĐÃ ĐĂNG NHẬP
        // 1. Nếu đang ở trang chủ (index), hiện Tên + nút Dashboard
        // 2. Nếu đang ở Dashboard, hiện Tên + nút Trang chủ
        const isDashboard = window.location.pathname.includes('dashboard.html');

        userNav.innerHTML = `
            <div class="user-info-wrapper" style="display: flex; align-items: center; gap: 15px;">
                <span class="user-name-text">
                    <i class="fa-solid fa-circle-user"></i> ${user.fullname}
                </span>
                
                ${isDashboard
                ? `<a href="index.html" class="btn-sm"><i class="fa-solid fa-house"></i> Trang chủ</a>`
                : `<a href="/views/dashboard.html" class="btn-sm"><i class="fa-solid fa-gauge"></i> Dashboard</a>`
            }
                
                <button onclick="logout()" class="btn-logout-small">
                    <i class="fa-solid fa-right-from-bracket"></i>
                </button>
            </div>
        `;
    } else {
        // TRƯỜNG HỢP CHƯA ĐĂNG NHẬP
        userNav.innerHTML = `<a href="/views/auth.html" class="btn-post">Đăng nhập</a>`;
    }
}

/* Detail */
async function renderProductDetail() {
    const container = document.getElementById('productDetail');
    if (!container) return;

    // Lấy ID từ URL: detail.html?id=5
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');

    if (!productId) {
        container.innerHTML = "<p>Sản phẩm không tồn tại.</p>";
        return;
    }

    try {
        const result = await API.products.getById(productId);
        const p = result.data;

        container.innerHTML = `
            <div class="detail-left">
                <img src="/images/thiet-bi.png" style="width: 100%; border-radius: 20px; box-shadow: var(--card-shadow);" alt="${p.title}">
                <div style="margin-top: 30px;">
                    <h3>Mô tả chi tiết</h3>
                    <p style="color: var(--text-muted); margin-top: 10px; line-height: 1.8;">${p.description || 'Chưa có mô tả chi tiết cho sản phẩm này.'}</p>
                </div>
            </div>

            <div class="detail-right">
                <span class="status-badge">${p.status_condition}</span>
                <h1 style="font-size: 2rem; margin: 10px 0;">${p.title}</h1>
                <p class="product-price" style="font-size: 2.2rem; margin-bottom: 25px;">${new Intl.NumberFormat('vi-VN').format(p.price)} đ</p>
                
                <div class="seller-box" style="background: #f8fafc; padding: 25px; border-radius: 16px; border: 1px solid #e2e8f0;">
                    <p style="color: var(--text-muted); font-size: 0.85rem; font-weight: 700;">NGƯỜI BÁN</p>
                    <div style="display: flex; align-items: center; gap: 15px; margin-top: 15px;">
                        <i class="fa-solid fa-circle-user" style="font-size: 40px; color: var(--primary);"></i>
                        <div>
                            <h4 style="font-size: 1.1rem;">${p.seller_name}</h4>
                            <p style="font-size: 0.9rem; color: var(--text-muted);">${p.seller_email}</p>
                            <p style="font-size: 0.9rem; color: var(--secondary); margin-top: 5px;">
                                <i class="fa-solid fa-phone"></i> <strong>${p.seller_phone}</strong>
                            </p>
                        </div>
                    </div>
                    <button class="btn-auth" style="margin-top: 20px; width: 100%;" onclick="alert('Tính năng Chat đang phát triển! Mong bạn thông cảm và tạm thời liên lạc bằng SĐT')">
                        <i class="fa-solid fa-comments"></i> Nhắn tin ngay
                    </button>
                </div>

                <div style="margin-top: 25px; padding: 10px; border-left: 4px solid var(--success); background: #f0fdf4;">
                    <small>Mẹo: Luôn kiểm tra thiết bị trực tiếp tại khuôn viên trường trước khi thanh toán.</small>
                </div>
            </div>
        `;
    } catch (error) {
        container.innerHTML = "<p class='error'>Lỗi kết nối server.</p>";
    }
}

/* Script for post product */
function initPostProduct() {
    const form = document.getElementById('postProductForm');
    const user = JSON.parse(localStorage.getItem('user'));

    // Kiểm tra đăng nhập
    if (!user) {
        alert("Vui lòng đăng nhập để đăng bán sản phẩm!");
        window.location.href = '/views/auth.html';
        return;
    }

    if (form) {
        form.onsubmit = async (e) => {
            e.preventDefault();

            const payload = {
                title: document.getElementById('title').value,
                price: document.getElementById('price').value,
                category_id: document.getElementById('category_id').value,
                status_condition: document.getElementById('status_condition').value,
                description: document.getElementById('description').value,
                seller_id: user.id // Gắn ID người bán từ LocalStorage
            };

            try {
                const res = await API.products.create(payload);
                if (res.success) {
                    alert("Đăng bán thành công! Sản phẩm của bạn đã có mặt trên sàn.");
                    window.location.href = 'index.html'; // Chuyển về trang chủ xem thành quả
                } else {
                    alert("Lỗi: " + res.message);
                }
            } catch (err) {
                alert("Lỗi kết nối server đăng tin!");
            }
        };
    }
}

// Trong document.addEventListener('DOMContentLoaded', ...)
if (document.getElementById('postProductForm')) {
    initPostProduct();
}