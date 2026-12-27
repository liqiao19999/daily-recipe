// 用 CDP 在 canvas 中把 SVG 缩放导出为各尺寸 PNG（需外部先启动 Edge 调试端口 9333）
const fs = require('fs');
const path = require('path');

const SVG_PATH = path.join(__dirname, 'icon-main.svg');
const OUT_DIR = __dirname;

const targets = [
  ['android-xxxhdpi-192.png', 192],
  ['android-xxhdpi-144.png', 144],
  ['android-xhdpi-96.png', 96],
  ['android-hdpi-72.png', 72],
  ['android-mdpi-48.png', 48],
  ['favicon-512.png', 512],
  ['apple-touch-180.png', 180],
];

async function main() {
  const list = await fetch('http://127.0.0.1:9333/json/list').then(r => r.json());
  const page = list.find(t => t.type === 'page');
  if (!page) throw new Error('no page target');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  let id = 0;
  const pending = new Map();
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result);
    }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const mid = ++id;
    pending.set(mid, { resolve, reject });
    ws.send(JSON.stringify({ id: mid, method, params }));
  });

  const svg = fs.readFileSync(SVG_PATH, 'utf8');
  const svgDataUrl = 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');

  await send('Page.enable');
  await send('Runtime.enable');

  for (const [name, size] of targets) {
    const expr = `(async () => {
      const img = new Image();
      await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(new Error('img load fail')); img.src = ${JSON.stringify(svgDataUrl)}; });
      const c = document.createElement('canvas');
      c.width = ${size}; c.height = ${size};
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, ${size}, ${size});
      return c.toDataURL('image/png').split(',')[1];
    })()`;
    const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + ' ' + JSON.stringify(r.result));
    const b64 = r.result.value;
    fs.writeFileSync(path.join(OUT_DIR, name), Buffer.from(b64, 'base64'));
    console.log(name, size, Buffer.from(b64, 'base64').length, 'bytes');
  }
  ws.close();
}

main().catch(e => { console.error(e); process.exit(1); });
