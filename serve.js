/*
 * 本地静态服务器（浏览器端验收用）：node serve.js
 * 提供项目根目录文件，默认 http://127.0.0.1:8733/
 */
var http = require('http');
var fs = require('fs');
var path = require('path');
var root = __dirname;
var mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.css': 'text/css; charset=utf-8'
};
http.createServer(function (req, res) {
  var p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/preview-v0.0.0.05.html';
  var f = path.join(root, p);
  fs.readFile(f, function (e, b) {
    if (e) { res.writeHead(404); res.end('not found'); return; }
    res.writeHead(200, { 'Content-Type': mime[path.extname(f)] || 'application/octet-stream' });
    res.end(b);
  });
}).listen(8733, '127.0.0.1', function () { console.log('preview server: http://127.0.0.1:8733/'); });
