import test from "node:test";
import assert from "node:assert/strict";
import { cosine, parseVectors, scoreAll, validate } from "../src/vectors.ts";
import { percentile, runBench } from "../src/bench.ts";

test("parses a json array", () => {
  const vectors = parseVectors('[{"id":"a","values":[1,0]},{"id":"b","values":[0,1]}]');
  assert.equal(vectors.length, 2);
  assert.equal(vectors[1].id, "b");
});

test("parses jsonl with fallback ids", () => {
  const vectors = parseVectors('{"values":[1,2]}\n{"values":[3,4]}\n');
  assert.deepEqual(vectors.map((v) => v.id), ["v0", "v1"]);
});

test("rejects empty input", () => {
  assert.throws(() => parseVectors("  "), /empty/);
});

test("validate rejects dimension mismatch", () => {
  assert.throws(
    () => validate([{ id: "a", values: [1, 2] }, { id: "b", values: [1] }]),
    /dimension mismatch/,
  );
});

test("cosine handles orthogonal and zero vectors", () => {
  assert.equal(cosine([1, 0], [0, 1]), 0);
  assert.equal(cosine([0, 0], [1, 1]), 0);
  assert.ok(Math.abs(cosine([1, 1], [1, 1]) - 1) < 1e-9);
});

test("scoreAll keeps ids", () => {
  const scored = scoreAll([{ id: "a", values: [1, 0] }], [1, 0]);
  assert.equal(scored[0].id, "a");
  assert.equal(scored[0].score, 1);
});

test("percentile clamps", () => {
  assert.equal(percentile([], 95), 0);
  assert.equal(percentile([3, 1, 2], 50), 2);
  assert.equal(percentile([3, 1, 2], 95), 3);
});

test("runBench rejects bad iters", () => {
  assert.throws(() => runBench([{ id: "a", values: [1] }], 0), /positive integer/);
});

test("runBench returns ordered percentiles", () => {
  const result = runBench([{ id: "a", values: [1, 0] }, { id: "b", values: [0, 1] }], 5);
  assert.equal(result.iters, 5);
  assert.equal(result.pairs, 2);
  assert.ok(result.p95 >= result.p50);
  assert.ok(result.best <= result.worst);
});
