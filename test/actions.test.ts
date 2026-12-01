import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BlockchainIQActions,
  BlockchainIQMarketBriefAction,
  BlockchainIQEventRiskAction,
} from "../src/actions.js";
import { BlockchainIQPlugin } from "../src/plugin.js";
import { createBiqPayFetch, BIQ_BASE_URL } from "../src/client.js";

test("plugin registers the two Blockchain IQ actions", () => {
  assert.equal(BlockchainIQPlugin.name, "blockchainiq");
  assert.deepEqual(
    BlockchainIQPlugin.actions.map((a) => a.name),
    ["BLOCKCHAINIQ_MARKET_BRIEF", "BLOCKCHAINIQ_EVENT_RISK"]
  );
  assert.equal(typeof BlockchainIQPlugin.methods.blockchainiqMarketBrief, "function");
  assert.equal(typeof BlockchainIQPlugin.methods.blockchainiqEventRisk, "function");
});

test("actions carry similes, examples, schemas and handlers", () => {
  for (const a of BlockchainIQActions) {
    assert.ok(a.similes.length >= 3);
    assert.ok(a.examples.length >= 1 && a.examples[0].length >= 1);
    assert.ok(a.schema);
    assert.equal(typeof a.handler, "function");
  }
  // Event-risk schema validates bounds.
  assert.equal(
    BlockchainIQEventRiskAction.schema.safeParse({ days: 7, minImportance: 2 }).success,
    true
  );
  assert.equal(
    BlockchainIQEventRiskAction.schema.safeParse({ days: 500 }).success,
    false
  );
  assert.ok(BlockchainIQMarketBriefAction.description.includes("$0.01"));
});

test("client refuses to build a pay-fetch without a payer key", () => {
  const savedPk = process.env.AGENT_PRIVATE_KEY;
  const savedBiq = process.env.BIQ_PAYER_PRIVATE_KEY;
  delete process.env.AGENT_PRIVATE_KEY;
  delete process.env.BIQ_PAYER_PRIVATE_KEY;
  try {
    assert.throws(() => createBiqPayFetch(), /AGENT_PRIVATE_KEY/);
  } finally {
    if (savedPk) process.env.AGENT_PRIVATE_KEY = savedPk;
    if (savedBiq) process.env.BIQ_PAYER_PRIVATE_KEY = savedBiq;
  }
});

test("API base URL points at the Blockchain IQ x402 catalog", () => {
  assert.equal(BIQ_BASE_URL, "https://www.blockchainiq.co/api/x402/v1");
});
