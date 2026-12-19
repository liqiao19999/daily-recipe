/*
 * 玻璃拟态风格规范验收：对照 StyleKit glassmorphism design.md 逐条核对
 * 运行：node verify-glass.js
 */
var fs = require('fs');
var h = fs.readFileSync('preview-v0.0.0.07.html', 'utf8');
var pass = 0, fail = 0;
function ok(cond, name) { if (cond) pass++; else { fail++; console.error('  ✗ ' + name); } }
function has(s, name) { ok(h.indexOf(s) >= 0, name); }

console.log('▸ 颜色 token');
has('#060a13', 'Night Deep 深夜底');
has('#0b1322', 'Night 页面底');
has('#16233a', 'Night Steel 次级面板');
has('#33517a', 'Moon Steel 结构色');
has('#7c9cc4', 'Moonlight 高光文字');
has('#e4b863', 'Champagne 唯一强调色');
has('rgba(255,255,255,0.08)', 'Glass Fill 8% 白填充');

console.log('▸ 玻璃光学三要素');
has('blur(40px) saturate(180%)', '40px 模糊 + 180% 饱和增强');
has('inset 0 1px 0 rgba(255,255,255,0.22)', '顶边 1px 白色内高光');
has('inset 0 -1px 0 rgba(2,6,16,0.35)', '底边 1px 深色内暗缘');
has('0 16px 40px rgba(3,7,18,0.5)', '外层深阴影');

console.log('▸ 圆角 / 动效');
has('--radius-cards:24px', '卡片 24px 圆角');
has('--radius-pills:999px', '胶囊全圆角');
has('cubic-bezier(0.16,1,0.3,1)', '统一缓动曲线');
has('--dur:500ms', '500ms 过渡');
has('prefers-reduced-motion', '减少动态效果适配');

console.log('▸ 背景必须有光');
has('.glow-a', '柔光斑 A（Moon Steel）');
has('.glow-b', '柔光斑 B（Champagne）');
has('.glow-c', '柔光斑 C');
has('filter:blur(70px)', '光斑大半径模糊');

console.log('▸ 字体 / 可访问性');
has("'Inter'", 'Inter 字体族');
has('font-weight:var(--fw-semibold)', '字重层级');
has(':focus-visible', '键盘焦点样式');
has('aria-label', '无障碍标签');

console.log('▸ 禁用项（不应出现）');
ok(h.indexOf('#667eea') < 0 && h.indexOf('#764ba2') < 0 && h.indexOf('#f093fb') < 0, '无紫粉 AI 渐变');
ok(h.indexOf('blur(4px)') < 0 && h.indexOf('backdrop-blur-sm') < 0, '无低模糊');

console.log('\n────────────────────────────');
console.log('规范验收：通过 ' + pass + ' / ' + (pass + fail) + '，失败 ' + fail);
console.log('────────────────────────────');
if (fail) process.exit(1);
