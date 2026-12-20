const form = document.getElementById('shorten-form');
const input = document.getElementById('url-input');
const shortenButton = document.getElementById('shorten-button');
const result = document.getElementById('result');
const shortUrl = document.getElementById('short-url');
const copyButton = document.getElementById('copy-button');
const message = document.getElementById('message');
const linksList = document.getElementById('links-list');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  message.textContent = '';
  result.classList.add('hidden');
  shortenButton.disabled = true;
  shortenButton.textContent = 'Creating link…';

  try {
    const response = await fetch('/api/shorten', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: input.value.trim() })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to shorten URL.');

    shortUrl.href = data.shortUrl;
    shortUrl.textContent = data.shortUrl;
    result.classList.remove('hidden');
    input.value = '';
    await loadLinks();
  } catch (error) {
    message.textContent = error.message || 'Could not connect to the server. Please try again.';
  } finally {
    shortenButton.disabled = false;
    shortenButton.innerHTML = 'Shorten link <span>↗</span>';
  }
});

copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(shortUrl.href);
    copyButton.textContent = 'Copied ✓';
    setTimeout(() => { copyButton.textContent = 'Copy link'; }, 1500);
  } catch {
    message.textContent = 'Clipboard access failed. Please copy the link manually.';
  }
});

document.getElementById('refresh-button').addEventListener('click', loadLinks);

async function loadLinks() {
  try {
    const response = await fetch('/api/urls');
    if (!response.ok) throw new Error('Request failed');
    const urls = await response.json();

    if (!urls.length) {
      linksList.innerHTML = '<div class="empty">No links created yet. Shorten your first URL above.</div>';
      return;
    }

    linksList.innerHTML = urls.map((item) => {
      const short = `${window.location.origin}/${encodeURIComponent(item.code)}`;
      const date = new Date(item.createdAt).toLocaleDateString();
      return `<article class="link-card">
        <div class="link-main">
          <a class="link-short" href="${short}" target="_blank" rel="noopener noreferrer">${short}</a>
          <div class="link-original">${escapeHtml(item.originalUrl)}</div>
        </div>
        <div class="link-meta">${Number(item.clicks) || 0} clicks · ${date}</div>
      </article>`;
    }).join('');
  } catch {
    linksList.innerHTML = '<div class="empty">Could not load link history. Check that the server is running and refresh.</div>';
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
}

loadLinks();
