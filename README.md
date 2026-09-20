# vbench

Benchmark cosine scoring over a small vector set and report p95 latency.

```
node --experimental-strip-types src/cli.ts vectors.json --iters 200
```

Input is either a JSON array or JSONL, one `{"id": "...", "values": [...]}` object per line.

```
file      vectors.json
vectors   128
iters     200
p50       0.041 ms
p95       0.067 ms
```

Add `--json` for a single JSON object instead of the aligned table.

Tests: `npm test`.
