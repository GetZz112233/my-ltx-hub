/**
 * Jasna-LTX Worker entry.
 *
 * Static files are served by Cloudflare Workers Static Assets (see `[assets]`
 * in wrangler.toml). Requests under /api/* are routed to the handlers in
 * functions/api/, which were originally written as Pages Functions.
 */
import * as fx from '../functions/api/fx.js';
import * as img from '../functions/api/img.js';
import * as sync from '../functions/api/sync.js';
import * as ts from '../functions/api/ts.js';
import * as v from '../functions/api/v.js';
import * as xsearch from '../functions/api/xsearch.js';
import * as xtest from '../functions/api/xtest.js';
import * as xtest2 from '../functions/api/xtest2.js';
import * as catchAll from '../functions/api/[[path]].js';

const ROUTES = {
  '/api/fx': fx,
  '/api/img': img,
  '/api/sync': sync,
  '/api/ts': ts,
  '/api/v': v,
  '/api/xsearch': xsearch,
  '/api/xtest': xtest,
  '/api/xtest2': xtest2,
};

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization',
  'Access-Control-Max-Age': '86400',
};

function pickHandler(mod, method) {
  if (!mod) return null;
  const name = 'onRequest' + method.charAt(0) + method.slice(1).toLowerCase();
  return mod[name] || mod.onRequest || null;
}

function methodNotAllowed() {
  return new Response(JSON.stringify({ ok: false, error: 'method not allowed' }), {
    status: 405,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      Allow: 'GET, POST, OPTIONS',
      ...CORS,
    },
  });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    let path = url.pathname;
    if (path.length > 1) path = path.replace(/\/+$/, '');

    if (path !== '/api' && !path.startsWith('/api/')) {
      return env.ASSETS.fetch(request);
    }

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS });
    }

    const mod = ROUTES[path] || catchAll;
    const handler = pickHandler(mod, request.method);
    if (!handler) return methodNotAllowed();

    return handler({
      request,
      env,
      params: {},
      data: {},
      waitUntil: (promise) => ctx.waitUntil(promise),
      passThroughOnException: () => ctx.passThroughOnException(),
      next: () => env.ASSETS.fetch(request),
    });
  },
};
