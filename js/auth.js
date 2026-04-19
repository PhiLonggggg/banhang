function showForm(id) {
  document.querySelectorAll('.form').forEach(f => {
    f.classList.remove('active');
    f.style.display = 'none';
  });
  document.querySelectorAll('.msg').forEach(m => {
    m.className = 'msg';
    m.textContent = '';
  });
  const el = document.getElementById(id);
  el.style.display = 'flex';
  requestAnimationFrame(() => el.classList.add('active'));
}

function showMsg(id, text, type = 'error') {
  const el = document.getElementById(id);
  el.textContent = text;
  el.className = `msg show ${type}`;
}

function clearMsg(id) {
  const el = document.getElementById(id);
  el.className = 'msg';
  el.textContent = '';
}

function setLoading(btn, loading, label) {
  if (loading) {
    btn.disabled = true;
    btn.innerHTML = '<div class="spinner"></div>';
  } else {
    btn.disabled = false;
    btn.innerHTML = label;
  }
}

async function apiCall(endpoint, data) {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return { status: res.status, data: await res.json() };
}

// =====================
//  LOGIN → chuyển trang
// =====================
async function login() {
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const btn = document.querySelector('#login-form .btn-primary');
  const btnLabel = '<span>Đăng nhập</span><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  clearMsg('login-msg');

  if (!email || !password) return showMsg('login-msg', 'Vui lòng nhập email và mật khẩu.');
  if (!isValidEmail(email)) return showMsg('login-msg', 'Email không hợp lệ.');

  setLoading(btn, true);

  try {
    const { data } = await apiCall('/api/login', { email, password });
    if (data.success) {
      // Lưu tên để hiện ở trang order
      sessionStorage.setItem('userName', data.name);
      // Chuyển sang trang đặt đồ ăn
      window.location.href = '/html/order.html';
    } else {
      showMsg('login-msg', data.message);
      setLoading(btn, false, btnLabel);
    }
  } catch {
    showMsg('login-msg', 'Không thể kết nối máy chủ.');
    setLoading(btn, false, btnLabel);
  }
}

// =====================
//  REGISTER
// =====================
async function register() {
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const confirm = document.getElementById('reg-confirm').value;
  const btn = document.querySelector('#register-form .btn-primary');
  const btnLabel = '<span>Tạo tài khoản</span><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  clearMsg('register-msg');

  if (!name || !email || !password || !confirm) return showMsg('register-msg', 'Vui lòng điền đầy đủ thông tin.');
  if (!isValidEmail(email)) return showMsg('register-msg', 'Email không hợp lệ.');
  if (password.length < 6) return showMsg('register-msg', 'Mật khẩu cần ít nhất 6 ký tự.');
  if (password !== confirm) return showMsg('register-msg', 'Mật khẩu xác nhận không khớp.');

  setLoading(btn, true);

  try {
    const { data } = await apiCall('/api/register', { name, email, password });
    if (data.success) {
      showMsg('register-msg', `Đăng ký thành công! Hãy đăng nhập.`, 'success');
      setTimeout(() => showForm('login-form'), 1500);
      document.getElementById('reg-name').value = '';
      document.getElementById('reg-email').value = '';
      document.getElementById('reg-password').value = '';
      document.getElementById('reg-confirm').value = '';
    } else {
      showMsg('register-msg', data.message);
      setLoading(btn, false, btnLabel);
    }
  } catch {
    showMsg('register-msg', 'Không thể kết nối máy chủ.');
    setLoading(btn, false, btnLabel);
  }
}

// =====================
//  FORGOT
// =====================
async function forgot() {
  const email = document.getElementById('forgot-email').value.trim();
  const btn = document.querySelector('#forgot-form .btn-primary');
  const btnLabel = '<span>Gửi yêu cầu</span>';

  clearMsg('forgot-msg');

  if (!email) return showMsg('forgot-msg', 'Vui lòng nhập email.');
  if (!isValidEmail(email)) return showMsg('forgot-msg', 'Email không hợp lệ.');

  setLoading(btn, true);

  try {
    const { data } = await apiCall('/api/forgot', { email });
    showMsg('forgot-msg', data.message, data.success ? 'success' : 'error');
    setLoading(btn, false, btnLabel);
  } catch {
    showMsg('forgot-msg', 'Không thể kết nối máy chủ.');
    setLoading(btn, false, btnLabel);
  }
}

// =====================
//  HELPERS
// =====================
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Password strength
document.addEventListener('DOMContentLoaded', () => {
  const pwInput = document.getElementById('reg-password');
  const fill = document.getElementById('strength-fill');
  const label = document.getElementById('strength-label');

  if (pwInput) {
    pwInput.addEventListener('input', () => {
      const score = getStrength(pwInput.value);
      const levels = [
        { w: '0%', color: '', text: '' },
        { w: '25%', color: '#e74c3c', text: 'Quá yếu' },
        { w: '50%', color: '#e67e22', text: 'Trung bình' },
        { w: '75%', color: '#f1c40f', text: 'Khá mạnh' },
        { w: '100%', color: '#27ae60', text: 'Mạnh' },
      ];
      const lvl = levels[score];
      fill.style.width = lvl.w;
      fill.style.background = lvl.color;
      label.textContent = lvl.text;
      label.style.color = lvl.color;
    });
  }

  // Enter key
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const active = document.querySelector('.form.active');
    if (!active) return;
    const id = active.id;
    if (id === 'login-form') login();
    else if (id === 'register-form') register();
    else if (id === 'forgot-form') forgot();
  });
});

function getStrength(pw) {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw) || /[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return Math.min(score, 4);
}