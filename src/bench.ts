import { performance } from "node:perf_hooks";
import { cosine, type Vector } from "./vectors.ts";

export type BenchResult = {
  iters: number;
  pairs: number;
  p50: number;
  p95: number;
  best: number;
  worst: number;
};

export function percentile(samples: number[], p: number): number {
  if (samples.length === 0) return 0;
  const sorted = [...samples].sort((a, b) => a - b);
  const rank = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.min(sorted.length - 1, Math.max(0, rank))];
}

export function scorePass(vectors: Vector[], query: number[]): number {
  let checksum = 0;
  for (const vector of vectors) {
    checksum += cosine(vector.values, query);
  }
  return checksum;
}

export function runBench(vectors: Vector[], iters: number, query?: number[]): BenchResult {
  if (!Number.isInteger(iters) || iters <= 0) {
    throw new Error("iters must be a positive integer");
  }
  const probe = query ?? vectors[0].values;
  const samples: number[] = [];
  for (let i = 0; i < iters; i += 1) {
    const start = performance.now();
    scorePass(vectors, probe);
    samples.push(performance.now() - start);
  }
  return {
    iters,
    pairs: vectors.length,
    p50: percentile(samples, 50),
    p95: percentile(samples, 95),
    best: Math.min(...samples),
    worst: Math.max(...samples),
  };
}
