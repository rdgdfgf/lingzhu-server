const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

// Render 会挂载磁盘到 /opt/render/project，将数据存在该目录下
const DATA_DIR = process.env.RENDER_DISK_MOUNT_PATH || '/opt/render/project';
const DATA_FILE = path.join(DATA_DIR, 'data.json');

function readStore() {
  if (!fs.existsSync(DATA_FILE)) {
    return { halls: [], dailyStats: {}, maixuData: {}, maixuMembers: [], aliasRules: '', welfareResults: {} };
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
}

function writeStore(data) { fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2)); }

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (username === 'superadmin' && password === 'super123') return res.json({ token: 'demo-super' });
  if (username === 'admin' && password === 'admin123') return res.json({ token: 'demo-admin' });
  res.status(401).json({ error: '账号或密码错误' });
});

function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token || (token !== 'demo-super' && token !== 'demo-admin')) return res.status(403).json({ error: '未授权' });
  next();
}

app.get('/api/sync', auth, (req, res) => res.json(readStore()));
app.post('/api/sync', auth, (req, res) => { writeStore(req.body); res.json({ success: true }); });

app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));