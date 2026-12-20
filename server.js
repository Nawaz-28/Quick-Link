
const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_PATH = path.join(__dirname, 'urls.json');

app.use(express.json({ limit: '10kb' }));

// Serve frontend files directly from the project root
app.use(express.static(__dirname));

function ensureDataFile() {
  if (!fs.existsSync(DATA_PATH)) {
    fs.writeFileSync(DATA_PATH, '[]', 'utf8');
  }
}

function readUrls() {
  ensureDataFile();
  return JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
}

function writeUrls(urls) {
  ensureDataFile();
  fs.writeFileSync(DATA_PATH, JSON.stringify(urls, null, 2), 'utf8');
}

function isHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function createCode() {
  return crypto.randomBytes(4).toString('hex');
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'Task 1 URL Shortener' });
});

app.post('/api/shorten', (req, res) => {
  const originalUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';

  if (!isHttpUrl(originalUrl)) {
    return res.status(400).json({ error: 'Please enter a valid http:// or https:// URL.' });
  }

  const urls = readUrls();
  let code;

  do {
    code = createCode();
  } while (urls.some(record => record.code === code));

  const record = {
    code,
    originalUrl,
    createdAt: new Date().toISOString(),
    clicks: 0
  };

  urls.unshift(record);
  writeUrls(urls);

  const shortUrl = `${req.protocol}://${req.get('host')}/${code}`;

  res.status(201).json({ code, originalUrl, shortUrl });
});

app.get('/api/urls', (_req, res) => {
  res.json(readUrls());
});

app.get('/:code', (req, res) => {
  const code = req.params.code;

  if (code === 'favicon.ico') return res.status(204).end();

  const urls = readUrls();
  const record = urls.find(item => item.code === code);

  if (!record) {
    return res.status(404).send('Short link not found.');
  }

  record.clicks = (record.clicks || 0) + 1;
  writeUrls(urls);

  res.redirect(302, record.originalUrl);
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`QuickLink running at http://localhost:${PORT}`);
});
