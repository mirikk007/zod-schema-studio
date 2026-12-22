'use strict';
const byId = (id) => document.getElementById(id);
const el = (tag, text = '', className = '') =>
  Object.assign(document.createElement(tag), { textContent: text, className });
const warn = (text) => (byId('alert').textContent = text);
async function readText(file, limit) {
  if (file.size > limit) throw Error('Размер файла превышает ' + limit / 1e6 + ' МБ');
  return file.text();
}
function download(blob, name) {
  const a = el('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
function saveJSON(value, name) {
  download(new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' }), name);
}
const script = document.createElement('script');
script.src = location.search === '?test' ? 'tests.js' : 'app.js';
document.body.append(script);
