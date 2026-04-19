const PRODUCTS = [
  { id: 1,  name: 'Cà phê đen',       desc: 'Đậm đà, thơm nguyên chất',              price: 25000, emoji: '☕', cat: 'coffee' },
  { id: 2,  name: 'Cà phê sữa đá',    desc: 'Béo ngậy, ngọt dịu, đá lạnh sảng khoái', price: 30000, emoji: '🧊', cat: 'coffee' },
  { id: 3,  name: 'Bạc xỉu',          desc: 'Sữa nhiều hơn cà phê, nhẹ nhàng',       price: 30000, emoji: '🥛', cat: 'coffee' },
  { id: 4,  name: 'Cappuccino',        desc: 'Espresso, foam sữa mịn mượt',           price: 45000, emoji: '☕', cat: 'coffee' },
  { id: 5,  name: 'Latte đá',          desc: 'Espresso hòa quyện cùng sữa tươi',      price: 50000, emoji: '🍵', cat: 'coffee' },
  { id: 6,  name: 'Cold brew',         desc: 'Ủ lạnh 12 tiếng, mượt mà, ít đắng',    price: 55000, emoji: '🧋', cat: 'coffee' },
  { id: 7,  name: 'Trà sữa trân châu', desc: 'Trà đen, sữa tươi, trân châu dai ngon', price: 40000, emoji: '🧋', cat: 'tea' },
  { id: 8,  name: 'Trà xanh matcha',   desc: 'Matcha Nhật Bản nguyên chất, béo nhẹ', price: 50000, emoji: '🍵', cat: 'tea' },
  { id: 9,  name: 'Trà đào cam sả',    desc: 'Thanh mát, thơm hương đào tự nhiên',   price: 45000, emoji: '🍑', cat: 'tea' },
  { id: 10, name: 'Trà sữa taro',      desc: 'Khoai môn tím bùi béo, màu tím đẹp',  price: 45000, emoji: '🫐', cat: 'tea' },
  { id: 11, name: 'Hồng trà sữa',      desc: 'Hồng trà Assam, sữa đặc thơm ngon',   price: 40000, emoji: '🍵', cat: 'tea' },
  { id: 12, name: 'Trà oolong sữa',    desc: 'Oolong đài loan, vị thanh nhẹ nhàng', price: 48000, emoji: '🧋', cat: 'tea' },
  { id: 13, name: 'Croissant bơ',      desc: 'Giòn rụm, thơm bơ Pháp',              price: 35000, emoji: '🥐', cat: 'cake' },
  { id: 14, name: 'Bánh tiramisu',     desc: 'Kem mascarpone mịn, cà phê đậm đà',   price: 55000, emoji: '🍰', cat: 'cake' },
  { id: 15, name: 'Cookie socola',     desc: 'Giòn rụm, tan trong miệng',            price: 25000, emoji: '🍪', cat: 'cake' },
  { id: 16, name: 'Cheesecake dâu',    desc: 'Phô mai béo ngậy, dâu tươi ngọt',     price: 60000, emoji: '🍓', cat: 'cake' },
  { id: 17, name: 'Bánh mochi',        desc: 'Dẻo thơm, nhân đậu đỏ truyền thống',  price: 30000, emoji: '🍡', cat: 'cake' },
  { id: 18, name: 'Donut phủ đường',   desc: 'Xốp mềm, phủ đường nhiều vị',         price: 28000, emoji: '🍩', cat: 'cake' },
  { id: 19, name: 'Nước ép cam',       desc: 'Cam vắt tươi, nguyên chất vitamin C',  price: 35000, emoji: '🍊', cat: 'juice' },
  { id: 20, name: 'Sinh tố xoài',      desc: 'Xoài chín ngọt, sữa chua mát lạnh',   price: 40000, emoji: '🥭', cat: 'juice' },
  { id: 21, name: 'Nước ép dưa hấu',  desc: 'Mát lạnh, giải nhiệt tức thì',        price: 30000, emoji: '🍉', cat: 'juice' },
  { id: 22, name: 'Sinh tố bơ sữa',   desc: 'Béo bùi, ngọt dịu, đặc sánh',        price: 45000, emoji: '🥑', cat: 'juice' },
];

let cart = [];
let currentCategory = 'all';
let currentSearch = '';

window.onload = () => {
  const name = sessionStorage.getItem('userName') || '';
  if (name) document.getElementById('user-greeting').textContent = `Xin chào, ${name}!`;
  renderProducts();
};

// =====================
//  RENDER PRODUCTS
// =====================
function renderProducts() {
  const grid = document.getElementById('products-grid');
  const filtered = PRODUCTS.filter(p => {
    const matchCat = currentCategory === 'all' || p.cat === currentCategory;
    const matchSearch = p.name.toLowerCase().includes(currentSearch.toLowerCase()) ||
                        p.desc.toLowerCase().includes(currentSearch.toLowerCase());
    return matchCat && matchSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = '<div class="no-results">😔 Không tìm thấy sản phẩm phù hợp</div>';
    return;
  }

  grid.innerHTML = filtered.map(p => `
    <div class="product-card">
      <div class="product-img">${p.emoji}</div>
      <div class="product-body">
        <div class="product-tag">${getCatLabel(p.cat)}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-desc">${p.desc}</div>
        <div class="product-footer">
          <div class="product-price">${formatPrice(p.price)}</div>
          <button class="add-btn" onclick="addToCart(${p.id})">+</button>
        </div>
      </div>
    </div>
  `).join('');
}

function getCatLabel(cat) {
  return { coffee: 'Cà phê', tea: 'Trà sữa', cake: 'Bánh ngọt', juice: 'Nước ép' }[cat] || '';
}

function filterCategory(cat, btn) {
  currentCategory = cat;
  document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderProducts();
}

function filterProducts() {
  currentSearch = document.getElementById('search-input').value;
  renderProducts();
}

// =====================
//  CART — fix chính ở đây
// =====================
function addToCart(id) {
  const product = PRODUCTS.find(p => p.id === id);
  const existing = cart.find(c => c.id === id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  renderCart();
  showToast(`Đã thêm ${product.name} vào giỏ`);
}

function changeQty(id, delta) {
  const idx = cart.findIndex(c => c.id === id);
  if (idx === -1) return;
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);
  renderCart();
}

function renderCart() {
  // Cập nhật badge số lượng
  const totalQty = cart.reduce((s, c) => s + c.qty, 0);
  document.getElementById('cart-count').textContent = totalQty;

  const cartItemsEl = document.getElementById('cart-items');
  const cartFooter  = document.getElementById('cart-footer');

  if (cart.length === 0) {
    // Giỏ trống
    cartItemsEl.innerHTML = `
      <div class="cart-empty">
        <div class="empty-icon">🛒</div>
        <p>Giỏ hàng trống</p>
        <span>Thêm đồ uống yêu thích nhé!</span>
      </div>`;
    cartFooter.style.display = 'none';
    return;
  }

  // Render từng item — KHÔNG dùng appendChild hay prepend, chỉ innerHTML
  cartItemsEl.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="ci-emoji">${item.emoji}</div>
      <div class="ci-info">
        <div class="ci-name">${item.name}</div>
        <div class="ci-price">${formatPrice(item.price)}</div>
      </div>
      <div class="ci-controls">
        <button class="ci-btn" onclick="changeQty(${item.id}, -1)">−</button>
        <span class="ci-qty">${item.qty}</span>
        <button class="ci-btn" onclick="changeQty(${item.id}, 1)">+</button>
      </div>
    </div>
  `).join('');

  // Tổng tiền
  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const total    = subtotal + 15000;
  document.getElementById('subtotal').textContent = formatPrice(subtotal);
  document.getElementById('total').textContent    = formatPrice(total);
  cartFooter.style.display = 'flex';
}

// =====================
//  TOGGLE CART
// =====================
function toggleCart() {
  document.getElementById('cart-sidebar').classList.toggle('open');
  document.getElementById('cart-overlay').classList.toggle('open');
}

// =====================
//  ORDER
// =====================
function placeOrder() {
  // Lưu giỏ hàng vào sessionStorage
  sessionStorage.setItem('sipnow_cart', JSON.stringify(cart));
  const addr = document.getElementById('delivery-addr').value.trim();
  if (!addr) {
    document.getElementById('delivery-addr').focus();
    showToast('Vui lòng nhập địa chỉ giao hàng');
    return;
  }

  const orderId  = 'SN' + Date.now().toString().slice(-6);
  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const total    = subtotal + 15000;

  document.getElementById('modal-msg').textContent  = `Tổng ${formatPrice(total)} · Giao đến: ${addr}`;
  document.getElementById('order-id').textContent   = `Mã đơn hàng: #${orderId}`;
  window.location.href = '/html/checkout.html';

  cart = [];
  renderCart();
  toggleCart();
  document.getElementById('delivery-addr').value = '';
  document.getElementById('delivery-note').value = '';
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
}

document.getElementById('modal-overlay').addEventListener('click', function(e) {
  if (e.target === this) closeModal();
});

// =====================
//  LOGOUT
// =====================
function logout() {
  sessionStorage.clear();
  window.location.href = '/html/login.html';
}

// =====================
//  HELPERS
// =====================
function formatPrice(n) {
  return n.toLocaleString('vi-VN') + 'đ';
}

let toastTimer;
function showToast(msg) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}