import worker from '../src/worker.js';

const kvData = new Map();
const env = {
  ASSETS: {
    async fetch(request) {
      return new Response('asset:' + new URL(request.url).pathname, { status: 200 });
    },
  },
  LTX_KV: {
    async list({ prefix = '' } = {}) {
      const keys = [...kvData.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name }));
      return { keys, list_complete: true };
    },
    async get(key, type) {
      const v = kvData.get(key);
      if (v === undefined) return null;
      return type === 'json' ? JSON.parse(v) : v;
    },
    async put(key, value) {
      kvData.set(key, value);
    },
    async delete(key) {
      kvData.delete(key);
    },
  },
};

const ctx = {
  waitUntil() {},
  passThroughOnException() {},
};

async function call(path, init) {
  const request = new Request('https://example.com' + path, init);
  const response = await worker.fetch(request, env, ctx);
  return { status: response.status, headers: response.headers, body: await response.text() };
}

const checks = [];
function check(name, condition, extra) {
  checks.push({ name, ok: !!condition, extra });
}

let r = await call('/');
check('static asset passthrough', r.status === 200 && r.body === 'asset:/', r);

r = await call('/api/status');
check('GET /api/status', r.status === 200 && JSON.parse(r.body).ok === true, r);

r = await call('/api/status', { method: 'OPTIONS' });
check('OPTIONS /api/status', r.status === 204 && r.headers.get('access-control-allow-origin') === '*', r.status);

r = await call('/api/fx?p=bad');
check('GET /api/fx validates p', r.status === 400 && JSON.parse(r.body).ok === false, r);

r = await call('/api/sync');
check('GET /api/sync', r.status === 200 && JSON.parse(r.body).ok === true, r);

r = await call('/api/sync', { method: 'POST' });
check('POST /api/sync without token', r.status === 500 && JSON.parse(r.body).error.includes('GITHUB_TOKEN'), r);

r = await call('/api/comments?code=ABC');
check('GET /api/comments', r.status === 200 && JSON.parse(r.body).ok === true, r);

r = await call('/api/does-not-exist');
check('unknown API route 404', r.status === 404, r);

r = await call('/api/does-not-exist', { method: 'OPTIONS' });
check('unknown API preflight', r.status === 204, r.status);

r = await call('/api/nope', { method: 'POST' });
check('unknown API POST', r.status === 404, r.status);

for (const c of checks) {
  console.log((c.ok ? 'PASS ' : 'FAIL ') + c.name + (c.ok ? '' : ' ' + JSON.stringify(c.extra)));
}
const failed = checks.filter((c) => !c.ok).length;
console.log(`\n${checks.length - failed}/${checks.length} checks passed`);
process.exit(failed ? 1 : 0);
