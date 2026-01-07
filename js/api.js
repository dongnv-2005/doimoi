// js/api.js
const BASE_URL = "http://localhost:3000/api";

// Hàm hỗ trợ lấy Header có kèm Token bảo mật
const getHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
    };
};

const API = {
    // --- QUẢN LÝ NGƯỜI DÙNG (FR-01, FR-02) ---
    auth: {
        login: async (email, password) => {
            const res = await fetch(`${BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            return await res.json();
        },
        register: async (fullname, email, phone, password) => {
            const res = await fetch(`${BASE_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ fullname, email, phone, password }) // Gửi đủ 4 trường
            });
            return await res.json();
        },
        getAllUsers: async (page = 1, limit = 10) => {
            const res = await fetch(`${BASE_URL}/auth/admin/users?page=${page}&limit=${limit}`, {
                headers: getHeaders()
            });
            return await res.json();
        },
        updateRole: async (id, role) => {
            const res = await fetch(`${BASE_URL}/auth/admin/users/${id}/role`, {
                method: 'PUT',
                headers: getHeaders(),
                body: JSON.stringify({ role })
            });
            return await res.json();
        }
    },

    // --- QUẢN LÝ SẢN PHẨM (FR-04, FR-05, FR-06) ---
    products: {
        getAll: async (search = '', category = '', min = '', max = '', page = 1, limit = 10, sellerId = '') => {
            const query = `search=${search}&category=${category}&minPrice=${min}&maxPrice=${max}&page=${page}&limit=${limit}&sellerId=${sellerId}`;
            const res = await fetch(`${BASE_URL}/products?${query}`);
            return await res.json();
        },
        create: async (productData) => {
            const res = await fetch(`${BASE_URL}/products`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(productData)
            });
            return await res.json();
        },
        getById: async (id) => {
            const res = await fetch(`${BASE_URL}/products/${id}`);
            return await res.json();
        }
    },

    // --- CHỨC NĂNG SỬA CHỮA (FR-08, FR-09) ---
    repairs: {
        sendRequest: async (data) => {
            const res = await fetch(`${BASE_URL}/repairs`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(data)
            });
            return await res.json();
        },
        getAll: async () => {
            const res = await fetch(`${BASE_URL}/repairs`, {
                headers: getHeaders()
            });
            return await res.json();
        }
    },
    create: async (productData) => {
        const res = await fetch(`${BASE_URL}/products`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}` // Bắt buộc Token
            },
            body: JSON.stringify(productData)
        });
        return await res.json();
    }
};