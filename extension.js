'use strict';
const SchemaKit = (() => {
  const { z } = Zod;
  function inspect(value) {
    let nodes = 0;
    function visit(v, depth) {
      if (depth > 15 || ++nodes > 10000) throw Error('Превышен лимит вложенности или размера JSON');
      if (v !== null && typeof v === 'object') {
        if (!Array.isArray(v) && Object.keys(v).length > 500) throw Error('Слишком много полей');
        for (const [key, x] of Object.entries(v)) {
          if (key === '__proto__') throw Error('Поле __proto__ не поддерживается');
          visit(x, depth + 1);
        }
      } else if (typeof v === 'number' && !Number.isFinite(v))
        throw Error('Число за пределами диапазона');
    }
    visit(value, 0);
    return value;
  }
  function parse(text) {
    if (text.length > 200000) throw Error('Лимит ввода 200 000 символов');
    return inspect(JSON.parse(text));
  }
  function infer(value, strict = true) {
    inspect(value);
    function build(samples, level) {
      if (!samples.length) return { schema: z.unknown(), code: 'z.unknown()' };
      const groups = new Map(),
        pad = '  '.repeat(level);
      for (const x of samples) {
        const type = x === null ? 'null' : Array.isArray(x) ? 'array' : typeof x;
        if (!groups.has(type)) groups.set(type, []);
        groups.get(type).push(x);
      }
      const nullable = groups.size > 1 && groups.delete('null');
      const choices = [];
      for (const [type, values] of groups) {
        if (type === 'object') {
          const keys = new Map();
          for (const obj of values)
            for (const [k, v] of Object.entries(obj)) {
              if (!keys.has(k)) keys.set(k, []);
              keys.get(k).push(v);
            }
          if (keys.size > 500) throw Error('Больше 500 полей в общей схеме');
          const fields = [],
            lines = [];
          for (const [key, entries] of keys) {
            const child = build(entries, level + 1),
              optional = entries.length !== values.length;
            fields.push([key, optional ? child.schema.optional() : child.schema]);
            lines.push(
              pad +
                '  ' +
                JSON.stringify(key) +
                ': ' +
                child.code +
                (optional ? '.optional()' : ''),
            );
          }
          const factory = strict ? 'strictObject' : 'object';
          choices.push({
            schema: z[factory](Object.fromEntries(fields)),
            code: 'z.' + factory + '({\n' + lines.join(',\n') + '\n' + pad + '})',
          });
        } else if (type === 'array') {
          const child = build(values.flat(), level);
          choices.push({ schema: z.array(child.schema), code: 'z.array(' + child.code + ')' });
        } else {
          if (!['null', 'string', 'number', 'boolean'].includes(type))
            throw Error('Ожидаются данные JSON');
          choices.push({ schema: z[type](), code: 'z.' + type + '()' });
        }
      }
      const result =
        choices.length === 1
          ? choices[0]
          : {
              schema: z.union(choices.map((c) => c.schema)),
              code: 'z.union([' + choices.map((c) => c.code).join(', ') + '])',
            };
      return nullable
        ? { schema: result.schema.nullable(), code: result.code + '.nullable()' }
        : result;
    }
    return build([value], 0);
  }
  function moduleText(code) {
    return (
      'import { z } from "zod";\n\nexport const schema = ' +
      code +
      ';\n\nexport type Payload = z.infer<typeof schema>;\n'
    );
  }
  return { infer, parse, moduleText };
})();
