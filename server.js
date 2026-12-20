const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_PATH = path.join(__dirname, 'data', 'urls.json');

app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

function ensureDataFile() {
  fs.mkdirSync(path.dirname(DATA_PATH), { recursive: true });
  if (!fs.existsSync(DATA_PATH)) fs.writeFileSync(DATA_PATH, '[]', 'utf8');
}
function readUrls() {
  ensureDataFile();
  try {
    const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('URL database could not be read:', error.message);
    throw new Error('URL data file is invalid. Please check data/urls.json.');
  }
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
    return res.status(400).json({ error: 'Please enter a valid URL beginning with http:// or https://.' });
  }

  const urls = readUrls();
  let code;
  do {
    code = createCode();
  } while (urls.some((record) => record.code === code));

  const record = {
    code,
    originalUrl,
    createdAt: new Date().toISOString(),
    clicks: 0
  };
  urls.unshift(record);
  writeUrls(urls);

  const shortUrl = `${req.protocol}://${req.get('host')}/${code}`;
  return res.status(201).json({ code, originalUrl, shortUrl });
});

app.get('/api/urls', (_req, res) => {
  res.json(readUrls());
});

app.get('/:code', (req, res) => {
  const code = req.params.code;
  if (code === 'favicon.ico') return res.status(204).end();

  const urls = readUrls();
  const record = urls.find((item) => item.code === code);
  if (!record) {
    return res.status(404).send('Short link not found. Go back to the homepage and create a new one.');
  }

  record.clicks = (record.clicks || 0) + 1;
  writeUrls(urls);
  return res.redirect(302, record.originalUrl);
});

app.use((err, _req, res, _next) => {
  console.error(err);
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }
  return res.status(500).json({ error: 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`Task 1 URL Shortener running at http://localhost:${PORT}`);
});
