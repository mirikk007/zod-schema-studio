'use strict';
byId('sample').value =
  '[\n  { "id": 1, "name": "Аня",\n    "tags": ["web"], "active": true },\n  { "id": 2, "name": "Лев",\n    "tags": [], "active": null },\n  { "id": 3, "name": "Саша" }\n]';
byId('other').value = '[\n  { "id": 4, "name": "Мила", "tags": ["design"] }\n]';
const statusBox = byId('status'),
  codeBox = byId('code');
function render() {
  let schema;
  warn('');
  statusBox.textContent = '';
  try {
    const result = SchemaKit.infer(SchemaKit.parse(byId('sample').value), byId('strict').checked);
    schema = result.schema;
    codeBox.value = SchemaKit.moduleText(result.code);
    byId('save').disabled = false;
  } catch (e) {
    warn('Образец · ' + e.message);
    codeBox.value = '';
    byId('save').disabled = true;
    return;
  }
  try {
    const result = schema.safeParse(SchemaKit.parse(byId('other').value));
    statusBox.className = result.success ? '' : 'bad';
    statusBox.textContent = result.success
      ? '✓ Документ соответствует схеме'
      : result.error.issues
          .slice(0, 8)
          .map(
            (i) =>
              '$' + i.path.map((k) => '[' + JSON.stringify(k) + ']').join('') + ' · ' + i.message,
          )
          .join('\n');
  } catch (e) {
    statusBox.className = 'bad';
    statusBox.textContent = e.message;
  }
}
for (const id of ['sample', 'other', 'strict']) byId(id).oninput = render;
byId('save').onclick = () =>
  download(new Blob([codeBox.value], { type: 'text/plain' }), 'schema.ts');
render();
