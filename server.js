const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = 2105;
const USERS_FILE = path.join(__dirname, 'data', 'users.json');

// Ensure data directory and users file exist
if (!fs.existsSync(path.join(__dirname, 'data'))) {
  fs.mkdirSync(path.join(__dirname, 'data'));
}
if (!fs.existsSync(USERS_FILE)) {
  fs.writeFileSync(USERS_FILE, JSON.stringify([]));
}

function getUsers() {
  return JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
}

function saveUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

function getBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try { resolve(JSON.parse(body)); }
      catch { resolve({}); }
    });
  });
}

function serveFile(res, filePath, contentType) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css',
  '.js':   'application/javascript',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.ico':  'image/x-icon',
};

const server = http.createServer(async (req, res) => {
  const parsed = url.parse(req.url, true);
  const pathname = parsed.pathname;

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204); res.end(); return;
  }

  // --- API ROUTES ---
  if (pathname === '/api/register' && req.method === 'POST') {
    const { name, email, password } = await getBody(req);
    if (!name || !email || !password) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ success: false, message: 'Vui lòng điền đầy đủ thông tin.' }));
    }
    const users = getUsers();
    if (users.find(u => u.email === email)) {
      res.writeHead(409, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ success: false, message: 'Email đã được đăng ký.' }));
    }
    users.push({ name, email, password, createdAt: new Date().toISOString() });
    saveUsers(users);
    res.writeHead(201, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ success: true, message: 'Đăng ký thành công!' }));
  }

  if (pathname === '/api/login' && req.method === 'POST') {
    const { email, password } = await getBody(req);
    const users = getUsers();
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ success: false, message: 'Email hoặc mật khẩu không đúng.' }));
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ success: true, message: 'Đăng nhập thành công!', name: user.name }));
  }

  if (pathname === '/api/forgot' && req.method === 'POST') {
    const { email } = await getBody(req);
    const users = getUsers();
    const user = users.find(u => u.email === email);
    if (!user) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ success: false, message: 'Không tìm thấy email này.' }));
    }
    // Simulate sending email (in real app, send actual email)
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ success: true, message: `Đã gửi link đặt lại mật khẩu tới ${email}` }));
  }

  // --- STATIC FILES ---
  if (pathname === '/' || pathname === '/index.html') {
    return serveFile(res, path.join(__dirname, 'html', 'login.html'), 'text/html; charset=utf-8');
  }

  const filePath = path.join(__dirname, pathname);
  const ext = path.extname(filePath);
  const contentType = MIME[ext] || 'text/plain';
  serveFile(res, filePath, contentType);
});

server.listen(PORT, () => {
  console.log(`\n✅ Server đang chạy tại: http://localhost:${PORT}`);
  console.log(`   Mở trình duyệt và truy cập: http://localhost:${PORT}\n`);
});