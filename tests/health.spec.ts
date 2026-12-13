import { expect, test } from "@playwright/test";

test("health check reports ok and is never cached", async ({ request }) => {
  const res = await request.get("/api/health");
  expect(res.status()).toBe(200);
  expect(await res.json()).toEqual({ status: "ok" });
  expect(res.headers()["cache-control"]).toContain("no-store");
});

test("site hub summary refuses requests without the hub's token", async ({ request }) => {
  const none = await request.get("/api/hub");
  expect(none.status()).toBe(401);
  expect(none.headers()["cache-control"]).toContain("no-store");
  const wrong = await request.get("/api/hub", { headers: { authorization: "Bearer not-the-token" } });
  expect(wrong.status()).toBe(401);
  expect(await wrong.json()).toEqual({ error: "Not allowed." });
});
