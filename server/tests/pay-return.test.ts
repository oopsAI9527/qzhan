// The address a payment platform sends the customer back to (core/pay_return.ts).
import { expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { orderReturnTarget, orderReturnUrl } from "../src/core/pay_return";

test("the return address is an ordinary one, and leads to the app's order page", () => {
  const u = new URL(orderReturnUrl("https://shop.example.com/", "SA-20261228-AB12CD"));
  expect([u.href, u.hash]).toEqual(["https://shop.example.com/order/SA-20261228-AB12CD", ""]);
  expect(orderReturnTarget(u.pathname)).toBe("/#/order/SA-20261228-AB12CD");
  expect(orderReturnTarget(`${u.pathname}/`)).toBe("/#/order/SA-20261228-AB12CD");
});

test("only one order id after /order/ is passed on; anything else is left to the app", () => {
  for (const p of ["/", "/order", "/order/", "/orders", "/order/a/b", "/order//evil.example", "/order/%2F%2Fevil.example", "/order/a%0d%0ab", "/x/order/SA-1", `/order/${"A".repeat(81)}`]) expect([p, orderReturnTarget(p)]).toEqual([p, null]);
});

test("no payment platform is handed a return address with 「#」", () => {
  const src = join(import.meta.dir, "../src");
  const files = (readdirSync(src, { recursive: true }) as string[]).filter((f) => f.endsWith(".ts"));
  expect(files.length).toBeGreaterThan(50);
  for (const f of files) {
    const bad = readFileSync(join(src, f), "utf8").split("\n").filter((l) => /\b(returnUrl|return_url|callbackUrl|quitUrl|quit_url|success_url|cancel_url)\b\s*:.*#\//.test(l));
    expect([f, bad]).toEqual([f, []]);
  }
});
