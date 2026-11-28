const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createHandler, validate } = require("../lib/waitlist");
const { createApp } = require("../server");
const { once } = require("node:events");
const valid = {
  email: " Player@Example.com ",
  consent: true,
  platform: "pc",
  language: "fr",
};
function res() {
  return {
    headers: {},
    setHeader(k, v) {
      this.headers[k] = v;
    },
    status(code) {
      this.code = code;
      return this;
    },
    json(value) {
      this.body = value;
      return this;
    },
  };
}
function req(body = valid) {
  return {
    method: "POST",
    headers: {
      host: "scanmyface.tech",
      origin: "https://scanmyface.tech",
      "content-type": "application/json",
    },
    body,
  };
}
test("requires consent and valid fields, normalizes email", () => {
  assert.equal(validate(valid).email, "player@example.com");
  for (const body of [
    { ...valid, consent: false },
    { ...valid, consent: "true" },
    { ...valid, email: "bad" },
    { ...valid, platform: "<script>" },
    { ...valid, language: "unknown" },
    null,
  ])
    assert.equal(validate(body), null);
});
test("records consent, retention and platform only after persistence", async () => {
  let call;
  const handler = createHandler(async () => ({
    updateOne: async (...args) => {
      call = args;
    },
  }));
  const response = res();
  await handler(req(), response);
  assert.equal(response.code, 200);
  assert.deepEqual(response.body, { ok: true });
  assert.deepEqual(call[0], { email: "player@example.com" });
  assert.equal(call[2].upsert, true);
  const data = call[1].$setOnInsert;
  assert.equal(data.consent, true);
  assert.equal(data.platform, "pc");
  assert.equal(data.expiresAt - data.createdAt, 365 * 86400000);
});
test("storage errors never report success", async () => {
  const response = res();
  await createHandler(async () => {
    throw Error("unavailable");
  })(req(), response);
  assert.equal(response.code, 503);
  assert.equal(response.body.ok, false);
});
test("duplicates succeed without overwriting or exposing membership", async () => {
  const response = res();
  await createHandler(async () => ({
    updateOne: async () => {
      throw Object.assign(Error("duplicate"), { code: 11000 });
    },
  }))(req(), response);
  assert.equal(response.code, 200);
  assert.deepEqual(response.body, { ok: true });
});
test("rejects foreign origins, malformed JSON, honeypot, non-POST and media types before storage", async () => {
  const handler = createHandler(async () => {
    assert.fail("must not access storage");
  });
  const cases = [
    [{ ...req(), method: "GET" }, 405],
    [
      {
        ...req(),
        headers: { ...req().headers, origin: "https://other.example" },
      },
      403,
    ],
    [req("{"), 400],
    [req({ ...valid, website: "spam" }), 400],
    [
      {
        ...req(),
        headers: { host: "scanmyface.tech", "content-type": "text/plain" },
      },
      415,
    ],
    [req({ ...valid, email: "a".repeat(255) + "@example.com" }), 400],
  ];
  for (const [request, code] of cases) {
    const response = res();
    await handler(request, response);
    assert.equal(response.code, code);
  }
});
test("public server excludes repository, payments and old app; waitlist works on same origin", async (t) => {
  const server = createApp(
    createHandler(async () => ({ updateOne: async () => ({}) })),
  ).listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;
  for (const path of [
    "/",
    "/en.html",
    "/privacy.html",
    "/terms.html",
    "/assets/site.js",
  ])
    assert.equal((await fetch(base + path)).status, 200, path);
  for (const path of [
    "/CLAUDE.md",
    "/server.js",
    "/ruvector.db",
    "/package.json",
    "/assets/../lib/waitlist.js",
  ])
    assert.equal((await fetch(base + path)).status, 404, path);
  assert.equal(
    (await fetch(base + "/app/index.html", { redirect: "manual" })).headers.get(
      "location",
    ),
    "/#waitlist",
  );
  assert.equal(
    (await fetch(base + "/api/create-checkout", { method: "POST" })).status,
    404,
  );
  const response = await fetch(base + "/api/waitlist", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(valid),
  });
  assert.equal(response.status, 200);
  assert.equal(
    (
      await fetch(base + "/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{",
      })
    ).status,
    400,
  );
});

test("every published page references existing local assets", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const root = path.resolve(__dirname, "../public-site");
  for (const page of ["index.html", "en.html", "privacy.html", "terms.html"]) {
    const html = fs.readFileSync(path.join(root, page), "utf8");
    for (const match of html.matchAll(/(?:src|href)="(\/[^"#?]*)"/g)) {
      const file = match[1] === "/" ? "/index.html" : match[1];
      assert.ok(fs.existsSync(path.join(root, file)), `${page}: ${file}`);
    }
    assert.ok(!html.includes("/app/index.html"));
    assert.ok(html.includes("/assets/favicon.png"));
  }
});
