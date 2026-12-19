/*
 * 版本号递增脚本（每次修改后运行）
 * 用法：node bump-version.js               末位 +1：0.0.0.01 → 0.0.0.02
 *       node bump-version.js 0.0.1.00      指定新版本
 * 会同步更新：VERSION、模板引用（由构建注入）、app/build.gradle（versionName + versionCode+1）、
 *             README 当前版本行与预览文件名、各验收脚本的预览文件名、CHANGELOG 新条目占位。
 * 之后还需：填写 CHANGELOG.md → node build-preview.js → 跑验收 → 存档/提交/发布。
 */
var fs = require('fs');
var path = require('path');

var dir = __dirname;
var verPath = path.join(dir, 'VERSION');
var oldVer = fs.readFileSync(verPath, 'utf8').trim();

function padLike(n, sample) {
  var s = String(n);
  while (s.length < sample.length) s = '0' + s;
  return s;
}
function nextPatch(v) {
  var parts = v.split('.');
  var last = parts[parts.length - 1];
  parts[parts.length - 1] = padLike(parseInt(last, 10) + 1, last);
  return parts.join('.');
}
function validVer(v) { return /^\d+(\.\d+){2,3}$/.test(v); }
function today() {
  var d = new Date();
  var p = function (x) { return x < 10 ? '0' + x : '' + x; };
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}

var newVer = process.argv[2] ? process.argv[2].replace(/^v/, '') : nextPatch(oldVer);
if (!validVer(newVer)) { console.error('版本号格式不正确：' + newVer); process.exit(1); }
if (newVer === oldVer) { console.error('新版本号与当前相同：' + oldVer); process.exit(1); }

// 0) 把当前版本的构建产物先归档到 versions/v<旧版本>/（若还没归档）
var oldHtml = path.join(dir, 'preview-v' + oldVer + '.html');
var oldSnapDir = path.join(dir, 'versions', 'v' + oldVer);
if (fs.existsSync(oldHtml)) {
  if (!fs.existsSync(oldSnapDir)) fs.mkdirSync(oldSnapDir, { recursive: true });
  var oldSnapHtml = path.join(oldSnapDir, 'preview-v' + oldVer + '.html');
  if (!fs.existsSync(oldSnapHtml)) fs.copyFileSync(oldHtml, oldSnapHtml);
}

// 1) VERSION
fs.writeFileSync(verPath, newVer, 'utf8');

// 2) app/build.gradle：versionName 与 versionCode；Models.kt：APP_VERSION
var gradlePath = path.join(dir, 'app', 'build.gradle');
if (fs.existsSync(gradlePath)) {
  var g = fs.readFileSync(gradlePath, 'utf8');
  g = g.replace(/versionName\s+'[^']*'/, "versionName '" + newVer + "'");
  g = g.replace(/versionCode\s+(\d+)/, function (m, n) { return 'versionCode ' + (parseInt(n, 10) + 1); });
  fs.writeFileSync(gradlePath, g, 'utf8');
}
var modelsPath = path.join(dir, 'app', 'src', 'main', 'java', 'com', 'example', 'myapp', 'data', 'Models.kt');
if (fs.existsSync(modelsPath)) {
  var ms = fs.readFileSync(modelsPath, 'utf8');
  ms = ms.replace(/APP_VERSION\s*=\s*"v[\d.]+"/, 'APP_VERSION = "v' + newVer + '"');
  fs.writeFileSync(modelsPath, ms, 'utf8');
}

// 3) README：当前版本行 + 预览文件名
var readmePath = path.join(dir, 'README.md');
if (fs.existsSync(readmePath)) {
  var r = fs.readFileSync(readmePath, 'utf8');
  r = r.replace(/(当前版本\s*\*\*v)[\d.]+(\*\*)/, '$1' + newVer + '$2');
  r = r.split('preview-v' + oldVer + '.html').join('preview-v' + newVer + '.html');
  fs.writeFileSync(readmePath, r, 'utf8');
}

// 4) 各脚本里的预览文件名
var oldName = 'preview-v' + oldVer + '.html';
var newName = 'preview-v' + newVer + '.html';
fs.readdirSync(dir).forEach(function (f) {
  if (!/\.js$/.test(f) || f === 'bump-version.js' || f === 'build-preview.js') return;
  var p = path.join(dir, f);
  try {
    var s = fs.readFileSync(p, 'utf8');
    if (s.indexOf(oldName) >= 0) {
      fs.writeFileSync(p, s.split(oldName).join(newName), 'utf8');
      console.log('  已更新脚本文件名引用：' + f);
    }
  } catch (e) {}
});

// 5) CHANGELOG 新条目占位
var clPath = path.join(dir, 'CHANGELOG.md');
if (fs.existsSync(clPath)) {
  var cl = fs.readFileSync(clPath, 'utf8');
  var entry = '## v' + newVer + ' · ' + today() + '（开发中）\n\n- ' + '\n\n<!-- 新版本写在这里 -->';
  if (cl.indexOf('<!-- 新版本写在这里 -->') >= 0) {
    cl = cl.replace('<!-- 新版本写在这里 -->', entry);
  } else {
    cl = entry + '\n\n' + cl;
  }
  fs.writeFileSync(clPath, cl, 'utf8');
}

console.log('版本号：v' + oldVer + ' → v' + newVer);
console.log('已更新：VERSION、app/build.gradle、README.md、脚本引用、CHANGELOG 占位');
console.log('下一步：1) 填写 CHANGELOG.md  2) node build-preview.js  3) 跑验收  4) 存档/提交/发布');
