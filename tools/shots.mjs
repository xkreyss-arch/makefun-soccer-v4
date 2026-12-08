// COUNTER — screenshot pipeline: serves game/ on localhost, renders
// ?shot=1..4 in headless Chrome at 1280x800, writes JPEGs to screenshots/,
// and downscales each to 300px for the readability check.
// Usage: node tools/shots.mjs [--shots-dir <dir>]
import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);
const here = fileURLToPath(new URL('.', import.meta.url));
const root = join(here, '..');
const gameDir = join(root, 'game');
const shotsDir = join(root, 'screenshots');
mkdirSync(shotsDir, { recursive: true });

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };

const server = createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  const path = join(gameDir, url === '/' ? 'index.html' : url);
  if (!path.startsWith(gameDir) || !existsSync(path)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[extname(path)] || 'application/octet-stream' });
  res.end(readFileSync(path));
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const CHROME = `${process.env.HOME}/.cache/ms-playwright/chromium-1187/chrome-linux/chrome`;

const NAMES = ['01-cover.jpg', '02-buildup.jpg', '03-counter.jpg', '04-fulltime.jpg'];
for (let n = 1; n <= 4; n++) {
  const png = join(shotsDir, `0${n}-tmp.png`);
  const url = `http://127.0.0.1:${port}/index.html?shot=${n}`;
  await run(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
    '--force-device-scale-factor=1',
    `--window-size=1280,887`, `--screenshot=${png}`, '--virtual-time-budget=3000', url]);
  // Convert to JPEG <256KiB and make a 300px check copy.
  await run('python3', ['-c', `
from PIL import Image
im = Image.open(${JSON.stringify(png)}).convert('RGB')
im = im.crop((0, 0, 1280, 800))  # viewport is the top 800 rows of the 887-tall window
im.save(${JSON.stringify(join(shotsDir, NAMES[n - 1]))}, 'JPEG', quality=88)
im.resize((300, 188)).save(${JSON.stringify(join('check', `0${n}-300.jpg`))}, 'JPEG', quality=85)
print(${JSON.stringify(`shot ${n}`)}, im.size)
`]);
  console.log(`shot ${n} done`);
}
server.close();
console.log('all shots written to', shotsDir);
