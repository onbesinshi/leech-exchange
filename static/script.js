// ========== API НАСТРОЙКИ ==========
const API_URL = '/api';

// ========== КОРЗИНА ==========
async function getCartCount() {
    const token = localStorage.getItem('token');
    if (!token) return 0;
    
    try {
        const response = await fetch(`${API_URL}/cart`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const cart = await response.json();
        return cart.reduce((sum, item) => sum + item.quantity, 0);
    } catch (error) {
        console.error('Ошибка получения корзины:', error);
        return 0;
    }
}

async function updateCartBadge() {
    const count = await getCartCount();
    const badge = document.getElementById('cartCount');
    if (badge) badge.innerText = count;
}

function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast-msg';
    toast.innerText = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
}

// ========== ОТРИСОВКА ТОВАРОВ ==========
async function renderCatalog() {
    const container = document.getElementById('productsGrid');
    if (!container) return;
    
    try {
        const response = await fetch(`${API_URL}/products`);
        if (!response.ok) throw new Error('Ошибка загрузки');
        const products = await response.json();
        
        container.innerHTML = products.map(p => `
            <div class="product-card">
                <div class="product-img">${p.icon || '🩸'}</div>
                <div class="product-info">
                    <div class="product-title">${p.name}</div>
                    <div class="product-desc">${p.description || 'Медицинская пиявка'}</div>
                    <div class="price">${p.price} ₽ / шт</div>
                    <button class="add-to-cart" data-id="${p.id}">➕ Добавить в корзину</button>
                </div>
            </div>
        `).join('');

        document.querySelectorAll('.add-to-cart').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = parseInt(btn.dataset.id);
                const token = localStorage.getItem('token');
                
                if (!token) {
                    showToast('⚠️ Войдите в систему');
                    setTimeout(() => window.location.href = '/login.html', 1000);
                    return;
                }
                
                try {
                    const response = await fetch(`${API_URL}/cart/add`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                        },
                        body: JSON.stringify({ product_id: id, quantity: 1 })
                    });
                    
                    if (response.ok) {
                        showToast('✅ Товар добавлен в корзину');
                        updateCartBadge();
                    } else {
                        showToast('❌ Ошибка при добавлении');
                    }
                } catch (error) {
                    console.error('Ошибка:', error);
                    showToast('❌ Ошибка соединения с сервером');
                }
            });
        });
    } catch (error) {
        console.error('Ошибка загрузки товаров:', error);
        container.innerHTML = '<div style="text-align:center;padding:2rem;">❌ Ошибка загрузки товаров</div>';
    }
}

// ========== АВТОРИЗАЦИЯ ==========
function updateAuthUI() {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const authButtons = document.getElementById('authButtons');
    const userPanel = document.getElementById('userPanel');
    const userNameSpan = document.getElementById('userName');
    
    if (token && user.name) {
        if (authButtons) authButtons.style.display = 'none';
        if (userPanel) userPanel.style.display = 'flex';
        if (userNameSpan) userNameSpan.innerText = `👤 ${user.name}`;
    } else {
        if (authButtons) authButtons.style.display = 'flex';
        if (userPanel) userPanel.style.display = 'none';
    }
}

// ========== ВЫХОД ==========
document.addEventListener('DOMContentLoaded', () => {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/';
        });
    }
});