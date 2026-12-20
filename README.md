# QuickLink — Task 1 URL Shortener

A simple full-stack URL shortener built with **Node.js, Express, HTML, CSS, and JavaScript**. Create compact links, redirect visitors to the original URL, and view saved links and click counts.

## Features
- Clean responsive frontend
- URL validation (HTTP/HTTPS only)
- Unique short-link codes
- Redirect endpoint
- Saved link history
- Click counter
- Copy-to-clipboard button
- Health-check endpoint

## Requirements
- Node.js 18 or later
- npm

## Run locally
1. Download or clone this repository.
2. Open the project folder in a terminal.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the server:
   ```bash
   npm start
   ```
5. Open http://localhost:3000

## API routes
| Method | Route | Description |
|---|---|---|
| GET | `/api/health` | Check server status |
| POST | `/api/shorten` | Create a short URL |
| GET | `/api/urls` | List saved URLs |
| GET | `/:code` | Redirect to the original URL |

### Create a short URL
Request:
```bash
curl -X POST http://localhost:3000/api/shorten -H "Content-Type: application/json" -d "{\"url\":\"https://example.com\"}"
```
Response example:
```json
{
  "code": "a1b2c3d4",
  "originalUrl": "https://example.com",
  "shortUrl": "http://localhost:3000/a1b2c3d4"
}
```

## Storage
URL records are saved in `data/urls.json`. This is suitable for a beginner internship project running as a single server. For production deployments or multiple server instances, use a managed database and persistent storage.

## Deploying
Deploy the Node.js project to a host that supports Node apps, set the start command to `npm start`, and use the host's assigned public URL. Confirm that the host preserves the `data/` folder between restarts if you need link history to persist.
