// No network: execute the real route with a restricted loader and mocked upstream.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
function load(file, fetch, configured = true) {
  const module = { exports: {} };
  const source = ts.transpileModule(fs.readFileSync(path.join(root, file), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  vm.runInNewContext(source, {
    module, exports: module.exports, Request, Response, AbortSignal,
    process: { env: configured ? { TELEGRAM_BOT_TOKEN: 'test-only', TELEGRAM_CHAT_ID: 'test-only' } : {} },
    fetch,
    require: (name) => {
      assert.equal(name, '@/lib/contact');
      return load('src/lib/contact.ts', fetch);
    },
  });
  return module.exports;
}
const { CONTACT_LIMITS } = load('src/lib/contact.ts');
const emailSuffix = '@' + ['a'.repeat(50), 'b'.repeat(50), 'c'.repeat(50), 'test'].join('.');
const maxEmail = 'x'.repeat(CONTACT_LIMITS.email - emailSuffix.length) + emailSuffix;
const valid = { name: 'Preview Test', email: 'preview@example.test', message: 'Mocked regression only.' };
const request = (body) => new Request('http://localhost/api/contact', { method: 'POST', body: JSON.stringify(body) });
test('reject invalid input without reaching delivery', async () => {
  let calls = 0;
  const { POST } = load('src/app/api/contact/route.ts', async () => { calls++; return Response.json({ ok: true }); });
  for (const body of [null, [], {}, { ...valid, email: 'invalid' }, { ...valid, name: ' ' },
    { ...valid, name: 'x'.repeat(CONTACT_LIMITS.name + 1) },
    { ...valid, email: maxEmail + 'x' },
    { ...valid, message: 'x'.repeat(CONTACT_LIMITS.message + 1) },
    { ...valid, message: '🙂'.repeat(Math.floor(CONTACT_LIMITS.message / 2)) + 'x'.repeat(CONTACT_LIMITS.message % 2 + 1) }]) {
    assert.equal((await POST(request(body))).status, 400);
  }
  assert.equal(calls, 0);
});
test('delivery confirmation must be successful and well shaped', async () => {
  for (const response of [() => Response.json({ ok: false }), () => Response.json({}, { status: 502 }),
    () => new Response('invalid'), () => { throw new Error('private upstream detail'); }]) {
    const { POST } = load('src/app/api/contact/route.ts', response);
    const result = await POST(request(valid));
    assert.equal(result.status, 502);
    assert.deepEqual(await result.json(), { error: 'Message could not be sent. Please try again or use email.' });
  }
});
test('simultaneous valid limits fit Telegram with the full envelope', async (t) => {
  for (const symbol of ['x', '🙂']) {
    const name = symbol.repeat(Math.floor(CONTACT_LIMITS.name / symbol.length)) + 'x'.repeat(CONTACT_LIMITS.name % symbol.length);
    const message = symbol.repeat(Math.floor(CONTACT_LIMITS.message / symbol.length)) + 'x'.repeat(CONTACT_LIMITS.message % symbol.length);
    let delivered;
    let calls = 0;
    const { POST } = load('src/app/api/contact/route.ts', async (_url, options) => {
      calls++;
      delivered = JSON.parse(options.body).text;
      return delivered.length > 4096
        ? Response.json({ ok: false }, { status: 400 })
        : Response.json({ ok: true });
    });
    const result = await POST(request({ name, email: maxEmail, message }));
    t.diagnostic(`${symbol === 'x' ? 'ASCII' : 'Unicode'} envelope length: ${delivered?.length}`);
    assert.equal(result.status, 200);
    assert.deepEqual(await result.json(), { ok: true });
    assert.equal(calls, 1);
    assert.ok(delivered.length <= 4096);
    assert.ok(delivered.includes(`Nama: ${name}\n`));
    assert.ok(delivered.includes(`Email: ${maxEmail}\n`));
    assert.ok(delivered.endsWith(message));
  }
});
test('missing configuration stays generic', async () => {
  const unconfigured = load('src/app/api/contact/route.ts', () => { throw new Error('must not call delivery'); }, false);
  const failure = await unconfigured.POST(request(valid));
  assert.equal(failure.status, 503);
  assert.deepEqual(await failure.json(), { error: 'Contact delivery is unavailable. Please use email.' });
});
