// =====================
//  VOUCHERS
// =====================
const VOUCHERS = {
  'SIPNOW10': { type: 'percent', value: 10, label: 'Giảm 10%' },
  'WELCOME':  { type: 'fixed',   value: 20000, label: 'Giảm 20.000đ' },
  'FREESHIP': { type: 'ship',    value: 15000, label: 'Miễn phí ship' },
};

let appliedVoucher = null;
let cartData = [];

// =====================
//  INIT
// =====================
window.onload = () => {
  // Load cart từ sessionStorage
  const saved = sessionStorage.getItem('sipnow_cart');
  cartData = saved ? JSON.parse(saved) : [];

  // Load thông tin đã lưu
  const info = JSON.parse(sessionStorage.getItem('sipnow_info') || '{}');
  if (info.name)     document.getElementById('c-name').value     = info.name;
  if (info.phone)    document.getElementById('c-phone').value    = info.phone;
  if (info.email)    document.getElementById('c-email').value    = info.email;
  if (info.city)     document.getElementById('c-city').value     = info.city;
  if (info.district) document.getElementById('c-district').value = info.district;
  if (info.address)  document.getElementById('c-address').value  = info.address;
  if (info.note)     document.getElementById('c-note').value     = info.note;

  // Tên người dùng
  const userName = sessionStorage.getItem('userName') || '';
  if (userName && !info.name) document.getElementById('c-name').value = userName;

  // Set date min = hôm nay
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('c-date').min = today;
  document.getElementById('c-date').value = today;
  document.getElementById('c-time').value = '08:00';

  renderOrderSummary();
};

// =====================
//  RENDER ORDER SUMMARY
// =====================
function renderOrderSummary() {
  const el = document.getElementById('order-items');

  if (!cartData || cartData.length === 0) {
    el.innerHTML = '<div class="empty-cart-msg">Giỏ hàng trống. <a href="/html/order.html">Thêm món</a></div>';
    document.getElementById('place-order-btn').disabled = true;
    updatePrices();
    return;
  }

  el.innerHTML = cartData.map(item => `
    <div class="order-item">
      <div class="oi-emoji">${item.emoji}</div>
      <div class="oi-info">
        <div class="oi-name">${item.name}</div>
        <div class="oi-qty">x${item.qty}</div>
      </div>
      <div class="oi-price">${formatPrice(item.price * item.qty)}</div>
    </div>
  `).join('');

  updatePrices();
}

function updatePrices() {
  const subtotal = cartData.reduce((s, c) => s + c.price * c.qty, 0);
  let ship = 15000;
  let discount = 0;

  if (appliedVoucher) {
    if (appliedVoucher.type === 'percent') discount = Math.round(subtotal * appliedVoucher.value / 100);
    if (appliedVoucher.type === 'fixed')   discount = appliedVoucher.value;
    if (appliedVoucher.type === 'ship')    { ship = 0; discount = 15000; }
  }

  const total = Math.max(0, subtotal + ship - discount);

  document.getElementById('s-subtotal').textContent = formatPrice(subtotal);
  document.getElementById('s-ship').textContent     = ship === 0 ? 'Miễn phí' : formatPrice(ship);
  document.getElementById('s-total').textContent    = formatPrice(total);

  const discRow = document.getElementById('discount-row');
  if (discount > 0) {
    discRow.style.display = 'flex';
    document.getElementById('s-discount').textContent = '−' + formatPrice(discount);
  } else {
    discRow.style.display = 'none';
  }
}

// =====================
//  VOUCHER
// =====================
function applyVoucher() {
  const code = document.getElementById('voucher-input').value.trim().toUpperCase();
  const msgEl = document.getElementById('voucher-msg');

  if (!code) { msgEl.textContent = 'Vui lòng nhập mã.'; msgEl.className = 'voucher-msg err'; return; }

  if (VOUCHERS[code]) {
    appliedVoucher = VOUCHERS[code];
    msgEl.textContent = `✓ Áp dụng thành công: ${appliedVoucher.label}`;
    msgEl.className = 'voucher-msg ok';
    updatePrices();
  } else {
    appliedVoucher = null;
    msgEl.textContent = 'Mã không hợp lệ hoặc đã hết hạn.';
    msgEl.className = 'voucher-msg err';
    updatePrices();
  }
}

// =====================
//  PAYMENT DETAIL
// =====================
function showPaymentDetail(type) {
  ['cod', 'bank', 'momo', 'card'].forEach(t => {
    const el = document.getElementById('detail-' + t);
    if (el) el.style.display = t === type ? 'block' : 'none';
  });
}

// =====================
//  SCHEDULE TOGGLE
// =====================
function toggleSchedule() {
  const val = document.querySelector('input[name="delivery-time"]:checked').value;
  document.getElementById('schedule-picker').style.display = val === 'schedule' ? 'flex' : 'none';
}

// =====================
//  AUTO SAVE
// =====================
function autoSave() {
  sessionStorage.setItem('sipnow_info', JSON.stringify({
    name:     document.getElementById('c-name').value,
    phone:    document.getElementById('c-phone').value,
    email:    document.getElementById('c-email').value,
    city:     document.getElementById('c-city').value,
    district: document.getElementById('c-district').value,
    address:  document.getElementById('c-address').value,
    note:     document.getElementById('c-note').value,
  }));
}

// =====================
//  VALIDATION
// =====================
function validate() {
  const name    = document.getElementById('c-name').value.trim();
  const phone   = document.getElementById('c-phone').value.trim();
  const city    = document.getElementById('c-city').value;
  const district= document.getElementById('c-district').value.trim();
  const address = document.getElementById('c-address').value.trim();

  if (!name)     { alert('Vui lòng nhập họ và tên.'); document.getElementById('c-name').focus(); return false; }
  if (!phone)    { alert('Vui lòng nhập số điện thoại.'); document.getElementById('c-phone').focus(); return false; }
  if (!/^(0|\+84)[0-9]{8,10}$/.test(phone.replace(/\s/g,''))) {
    alert('Số điện thoại không hợp lệ.'); document.getElementById('c-phone').focus(); return false;
  }
  if (!city)    { alert('Vui lòng chọn tỉnh/thành phố.'); document.getElementById('c-city').focus(); return false; }
  if (!district){ alert('Vui lòng nhập quận/huyện.'); document.getElementById('c-district').focus(); return false; }
  if (!address) { alert('Vui lòng nhập địa chỉ cụ thể.'); document.getElementById('c-address').focus(); return false; }

  // Validate thẻ nếu chọn card
  const payMethod = document.querySelector('input[name="payment"]:checked').value;
  if (payMethod === 'card') {
    const cardNum = document.getElementById('card-num').value.replace(/\s/g,'');
    const cardExp = document.getElementById('card-exp').value;
    const cardCvv = document.getElementById('card-cvv').value;
    if (cardNum.length < 16) { alert('Số thẻ không hợp lệ.'); return false; }
    if (!/^\d{2}\/\d{2}$/.test(cardExp)) { alert('Ngày hết hạn không hợp lệ (MM/YY).'); return false; }
    if (cardCvv.length < 3) { alert('CVV không hợp lệ.'); return false; }
  }

  return true;
}

// =====================
//  PLACE ORDER
// =====================
function placeOrder() {
  if (cartData.length === 0) { alert('Giỏ hàng trống!'); return; }
  if (!validate()) return;

  const name      = document.getElementById('c-name').value.trim();
  const phone     = document.getElementById('c-phone').value.trim();
  const city      = document.getElementById('c-city').value;
  const district  = document.getElementById('c-district').value.trim();
  const address   = document.getElementById('c-address').value.trim();
  const note      = document.getElementById('c-note').value.trim();
  const payMethod = document.querySelector('input[name="payment"]:checked').value;
  const timeOpt   = document.querySelector('input[name="delivery-time"]:checked').value;
  const payLabels = { cod: 'Tiền mặt (COD)', bank: 'Chuyển khoản', momo: 'Ví MoMo', card: 'Thẻ tín/ghi nợ' };

  const subtotal  = cartData.reduce((s, c) => s + c.price * c.qty, 0);
  let ship = 15000, discount = 0;
  if (appliedVoucher) {
    if (appliedVoucher.type === 'percent') discount = Math.round(subtotal * appliedVoucher.value / 100);
    if (appliedVoucher.type === 'fixed')   discount = appliedVoucher.value;
    if (appliedVoucher.type === 'ship')    { ship = 0; discount = 15000; }
  }
  const total = Math.max(0, subtotal + ship - discount);

  const orderId = 'SN' + Date.now().toString().slice(-6);

  let timeStr = 'Giao ngay (15–25 phút)';
  if (timeOpt === 'schedule') {
    const d = document.getElementById('c-date').value;
    const t = document.getElementById('c-time').value;
    timeStr = `${t} ngày ${d}`;
  }

  document.getElementById('modal-desc').textContent = `Cảm ơn ${name}! Đơn hàng đang được chuẩn bị.`;
  document.getElementById('order-detail-box').innerHTML = `
    <div>📦 Mã đơn: <strong>#${orderId}</strong></div>
    <div>📍 Giao đến: ${address}, ${district}, ${city}</div>
    <div>💳 Thanh toán: ${payLabels[payMethod]}</div>
    <div>🕐 Thời gian: ${timeStr}</div>
    <div>💰 Tổng tiền: <strong>${formatPrice(total)}</strong></div>
    ${note ? `<div>📝 Ghi chú: ${note}</div>` : ''}
  `;

  document.getElementById('modal-overlay').classList.add('open');

  // Xóa giỏ hàng
  cartData = [];
  sessionStorage.removeItem('sipnow_cart');
}

function goHome() {
  sessionStorage.removeItem('sipnow_cart');
  window.location.href = '/html/order.html';
}

// =====================
//  CARD FORMAT
// =====================
function formatCardNum(el) {
  let v = el.value.replace(/\D/g, '').substring(0, 16);
  el.value = v.replace(/(.{4})/g, '$1 ').trim();
}

function formatExpiry(el) {
  let v = el.value.replace(/\D/g, '').substring(0, 4);
  if (v.length >= 3) v = v.slice(0,2) + '/' + v.slice(2);
  el.value = v;
}

// =====================
//  COPY
// =====================
function copyText(text) {
  navigator.clipboard.writeText(text).then(() => showToast('Đã sao chép!'));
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
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
}