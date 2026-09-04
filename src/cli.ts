#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { parseVectors, validate } from "./vectors.ts";
import { runBench, type BenchResult } from "./bench.ts";

export type Options = {
  file: string;
  iters: number;
  json: boolean;
};

const USAGE = "usage: vbench <vectors.json> [--iters N] [--json]";

export function parseArgs(argv: string[]): Options {
  let file = "";
  let iters = 200;
  let json = false;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--iters") {
      const raw = argv[i + 1];
      if (raw === undefined) throw new Error("--iters needs a value");
      iters = Number.parseInt(raw, 10);
      i += 1;
    } else if (arg === "--json") {
      json = true;
    } else if (arg === "--help" || arg === "-h") {
      console.log(USAGE);
      process.exit(0);
    } else if (arg.startsWith("--")) {
      throw new Error(`unknown flag ${arg}`);
    } else if (file === "") {
      file = arg;
    } else {
      throw new Error(`unexpected argument ${arg}`);
    }
  }
  if (file === "") throw new Error("missing vectors file");
  if (!Number.isInteger(iters) || iters <= 0) throw new Error("iters must be a positive integer");
  return { file, iters, json };
}

export function formatReport(name: string, result: BenchResult): string {
  const lines = [
    `file      ${name}`,
    `vectors   ${result.pairs}`,
    `iters     ${result.iters}`,
    `p50       ${result.p50.toFixed(3)} ms`,
    `p95       ${result.p95.toFixed(3)} ms`,
    `best      ${result.best.toFixed(3)} ms`,
    `worst     ${result.worst.toFixed(3)} ms`,
  ];
  return lines.join("\n");
}

export function main(argv: string[]): number {
  try {
    const options = parseArgs(argv);
    const text = readFileSync(options.file, "utf8");
    const vectors = parseVectors(text);
    validate(vectors);
    const result = runBench(vectors, options.iters);
    if (options.json) {
      console.log(JSON.stringify({ file: options.file, ...result }));
    } else {
      console.log(formatReport(options.file, result));
    }
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`vbench: ${message}`);
    return 2;
  }
}

if (process.argv[1] && process.argv[1].endsWith("cli.ts")) {
  process.exitCode = main(process.argv.slice(2));
}
