// node --test src/lib/request-guard.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { clientIp } from "./request-guard.ts";

const req = (xff: string) => new Request("https://x.test", { headers: { "x-forwarded-for": xff } });

test("takes the address our proxy appended, not the one the client wrote", () => {
  assert.equal(clientIp(req("6.6.6.6, 41.202.1.1")), "41.202.1.1");
  assert.equal(clientIp(req("6.6.6.6, 41.202.1.1, 172.18.0.2")), "41.202.1.1");
  assert.equal(clientIp(req("41.202.1.1")), "41.202.1.1");
});
