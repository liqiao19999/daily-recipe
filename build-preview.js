/*
 * 构建自包含预览页：把 recipe-core.js 内联进 preview.template.html
 * 运行：node build-preview.js
 * 产出：preview-v0.0.0.01.html（本地单文件，双击即用）
 *       index.html（同一内容，GitHub Pages 根目录直接可访问）
 */
var fs = require('fs');
var path = require('path');

var dir = __dirname;
var tpl = fs.readFileSync(path.join(dir, 'preview.template.html'), 'utf8');
var core = fs.readFileSync(path.join(dir, 'recipe-core.js'), 'utf8');

if (tpl.indexOf('/*__RECIPE_CORE__*/') < 0) {
  console.error('模板缺少注入占位符 /*__RECIPE_CORE__*/');
  process.exit(1);
}
// 防止 core 中出现 </script> 破坏内联（本 core 不含，但做防御）
var safeCore = core.replace(/<\/script>/gi, '<\\/script>');
var out = tpl.replace('/*__RECIPE_CORE__*/', safeCore);
fs.writeFileSync(path.join(dir, 'preview-v0.0.0.01.html'), out, 'utf8');
fs.writeFileSync(path.join(dir, 'index.html'), out, 'utf8');
// 纯静态发布目录（App Publishing 不接受 Gradle 项目根）
var webDir = path.join(dir, 'web');
if (!fs.existsSync(webDir)) fs.mkdirSync(webDir);
fs.writeFileSync(path.join(webDir, 'index.html'), out, 'utf8');
console.log('已生成 preview-v0.0.0.01.html + index.html + web/index.html (' + out.length + ' 字节)');
