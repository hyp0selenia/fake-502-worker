import assert from "node:assert/strict";
import test from "node:test";
import worker from "../src/worker.js";

const origin = "https://example.com";
const headers = { "cf-ray": "0123456789abcdef" };
const httpStatuses = [404, 500, 502, 503, 504, 520, 521, 522, 523, 524, 525, 526, 527];
const cloudflareStatuses = new Map([
  [1000, 403], [1001, 409], [1014, 403], [1015, 429],
  [1016, 530], [1020, 403], [1101, 500], [1102, 503],
]);

test("random error pages display their actual HTTP response status", async (t) => {
  let random = 0;
  t.mock.method(Math, "random", () => random);
  const seenHttp = new Set();
  const seenCloudflare = new Set();

  for (let i = 0; i < 100; i++) {
    random = (i + 0.5) / 100;
    const response = await worker.fetch(new Request(`${origin}/`, { headers }));
    const html = await response.text();

    assert.match(html, new RegExp(`<title>${response.status}: `));
    assert.match(html, new RegExp(`<span class="code-label">Error code ${response.status}</span>`));
    assert.match(response.headers.get("cache-control"), /\bno-transform\b/);

    const cloudflareCode = html.match(/Cloudflare error code (\d+)/);
    if (cloudflareCode) {
      const code = Number(cloudflareCode[1]);
      assert.equal(response.status, cloudflareStatuses.get(code));
      seenCloudflare.add(code);
    } else {
      assert.ok(httpStatuses.includes(response.status));
      seenHttp.add(response.status);
    }
  }

  assert.deepEqual(seenHttp, new Set(httpStatuses));
  assert.deepEqual(seenCloudflare, new Set(cloudflareStatuses.keys()));
});

test("error page uses embedded resources and favicon fallback succeeds", async () => {
  const document = await worker.fetch(new Request(`${origin}/missing`, { headers }));
  const html = await document.text();
  assert.equal(document.status, 404);
  assert.match(html, /<span class="code-label">Error code 404<\/span>/);
  assert.match(html, /<link rel="icon" href="data:image\/svg\+xml,/);
  assert.doesNotMatch(html, /<(?:script|img)\b[^>]*\bsrc=|<link\b[^>]*rel="stylesheet"/i);

  for (const method of ["GET", "HEAD"]) {
    const favicon = await worker.fetch(new Request(`${origin}/favicon.ico`, { method }));
    assert.equal(favicon.status, 204);
    assert.equal(await favicon.text(), "");
  }
});
