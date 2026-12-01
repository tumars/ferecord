import assert from 'node:assert/strict';
import test from 'node:test';
import { middleware } from '../middleware.js';

test('Artclue 旧入口永久重定向，保留路径、语言和流量来源', () => {
  const old = 'https://www.ferecord.com/art-history-atlas';
  const current = 'https://artclue.ferecord.com';
  const cases = [
    ['', '/'],
    ['/?lang=ja&utm_source=chatgpt.com', '/?lang=ja&utm_source=chatgpt.com'],
    ['/guides/?utm_source=example&utm_campaign=look%20closer', '/guides/?utm_source=example&utm_campaign=look%20closer'],
    ['//example.org/?lang=en', '//example.org/?lang=en'],
  ];
  for (const [suffix, expected] of cases) {
    const response = middleware({ request: new Request(old + suffix), next: () => assert.fail('expected redirect') });
    assert.equal(response.status, 301);
    assert.equal(response.headers.get('location'), current + expected);
    assert.equal(response.headers.get('cache-control'), 'no-store');
  }
});

test('Artclue 迁移入口以外的请求继续走主站现有路由', () => {
  const response = new Response('continued');
  for (const path of ['/', '/api/art-history-atlas/suggestions', '/art-history-atlas-other']) {
    const request = new Request('https://www.ferecord.com' + path);
    assert.equal(middleware({ request, next: () => response }), response);
  }
});
