/*
 * 构建自包含预览页：把 recipe-core.js 内联进 preview.template.html
 * 运行：node build-preview.js
 * 版本号唯一来源：VERSION 文件（改版本用 node bump-version.js，不要手改）
 * 产出：preview-v<版本>.html（本地单文件，双击即用）
 *       index.html（同一内容，GitHub Pages 根目录直接可访问）
 *       web/index.html（纯静态发布目录，供 App Publishing 使用）
 */
var fs = require('fs');
var path = require('path');

var dir = __dirname;
var version = fs.readFileSync(path.join(dir, 'VERSION'), 'utf8').trim();
var tpl = fs.readFileSync(path.join(dir, 'preview.template.html'), 'utf8');
var core = fs.readFileSync(path.join(dir, 'recipe-core.js'), 'utf8');

// 注入版本号（模板中用 v__VERSION__ 占位）
tpl = tpl.split('__VERSION__').join(version);

// 内联 App 图标（SVG data URI），保持单文件自包含
var iconPath = path.join(dir, 'app-icon', 'icon-main.svg');
var iconTags = '';
if (fs.existsSync(iconPath)) {
  var svg = fs.readFileSync(iconPath, 'utf8').replace(/\s+/g, ' ').trim();
  var iconUri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  iconTags = '<link rel="icon" type="image/svg+xml" href="' + iconUri + '">\n'
    + '<link rel="apple-touch-icon" href="' + iconUri + '">\n';
}

if (tpl.indexOf('/*__RECIPE_CORE__*/') < 0) {
  console.error('模板缺少注入占位符 /*__RECIPE_CORE__*/');
  process.exit(1);
}
// 内联二维码生成库（vendor/qrcode.js，MIT），用于分享码二维码
var qrPath = path.join(dir, 'vendor', 'qrcode.js');
var qrLib = fs.existsSync(qrPath) ? fs.readFileSync(qrPath, 'utf8').replace(/<\/script>/gi, '<\\/script>') : '';
if (tpl.indexOf('/*__QRCODE__*/') >= 0) {
  tpl = tpl.replace('/*__QRCODE__*/', function () { return qrLib; });
}
// 内联二维码解码库（vendor/jsqr.js，jsQR 1.4.0，Apache-2.0），用于图片扫码兜底（桌面端无 BarcodeDetector 时）
var jsqrPath = path.join(dir, 'vendor', 'jsqr.js');
var jsqrLib = fs.existsSync(jsqrPath) ? fs.readFileSync(jsqrPath, 'utf8').replace(/<\/script>/gi, '<\\/script>') : '';
if (tpl.indexOf('/*__JSQR__*/') >= 0) {
  tpl = tpl.replace('/*__JSQR__*/', function () { return jsqrLib; });
}
// 防止 core 中出现 </script> 破坏内联（本 core 不含，但做防御）
var safeCore = core.replace(/<\/script>/gi, '<\\/script>');
var out = tpl.replace('/*__RECIPE_CORE__*/', safeCore);
// 把图标标签注入 <head> 之后
out = out.replace(/<head>/, '<head>\n' + iconTags);
var outName = 'preview-v' + version + '.html';
fs.writeFileSync(path.join(dir, outName), out, 'utf8');
fs.writeFileSync(path.join(dir, 'index.html'), out, 'utf8');
// 纯静态发布目录（App Publishing 不接受 Gradle 项目根）
var webDir = path.join(dir, 'web');
if (!fs.existsSync(webDir)) fs.mkdirSync(webDir);
fs.writeFileSync(path.join(webDir, 'index.html'), out, 'utf8');
console.log('已生成 ' + outName + ' + index.html + web/index.html (' + out.length + ' 字节) · v' + version);
