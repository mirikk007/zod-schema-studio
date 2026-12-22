'use strict';
async function runChecks() {
  let passed = 0;
  function equal(a, b) {
    if (JSON.stringify(a) !== JSON.stringify(b))
      throw Error(JSON.stringify(a) + ' !== ' + JSON.stringify(b));
    passed++;
  }
  function fails(fn) {
    try {
      fn();
    } catch {
      passed++;
      return;
    }
    throw Error('Expected rejection');
  }
  const { schema, code } = SchemaKit.infer([{ a: 1, b: [1, 'x'] }, { a: null }]);
  equal(schema.safeParse([{ a: null }]).success, true);
  equal(schema.safeParse([{ a: 3, b: [false] }]).success, false);
  equal(schema.safeParse([{ a: 1, z: 1 }]).success, false);
  equal(schema.safeParse([{}]).success, false);
  equal(SchemaKit.infer({ a: 1 }, false).schema.parse({ a: 2, b: 0 }), { a: 2 });
  equal(code.includes('.nullable()'), true);
  equal(code.includes('.optional()'), true);
  equal(SchemaKit.infer([]).code, 'z.array(z.unknown())');
  equal(SchemaKit.infer(null).code, 'z.null()');
  fails(() => SchemaKit.parse('{"__proto__":1}'));
  fails(() => SchemaKit.parse('1e600'));
  fails(() => SchemaKit.parse('['.repeat(16) + '0' + ']'.repeat(16)));

  warn('PASS ' + passed);
}
runChecks().catch((e) => warn('FAIL ' + e.message));
