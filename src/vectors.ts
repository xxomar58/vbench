export type Vector = {
  id: string;
  values: number[];
};

export function parseVectors(text: string): Vector[] {
  const trimmed = text.trim();
  if (trimmed.length === 0) {
    throw new Error("input is empty");
  }
  if (trimmed.startsWith("[")) {
    const rows = JSON.parse(trimmed) as Array<{ id?: string; values: number[] }>;
    return rows.map((row, index) => ({
      id: row.id ?? `v${index}`,
      values: row.values,
    }));
  }
  const out: Vector[] = [];
  for (const line of trimmed.split("\n")) {
    if (line.trim().length === 0) continue;
    const row = JSON.parse(line) as { id?: string; values: number[] };
    out.push({ id: row.id ?? `v${out.length}`, values: row.values });
  }
  return out;
}

export function validate(vectors: Vector[]): void {
  if (vectors.length === 0) {
    throw new Error("no vectors parsed");
  }
  const dim = vectors[0].values.length;
  if (dim === 0) {
    throw new Error("vector dimension is zero");
  }
  const seen = new Set<string>();
  for (const vector of vectors) {
    if (vector.values.length !== dim) {
      throw new Error(`dimension mismatch at ${vector.id}`);
    }
    if (seen.has(vector.id)) {
      throw new Error(`duplicate id ${vector.id}`);
    }
    seen.add(vector.id);
    for (const value of vector.values) {
      if (!Number.isFinite(value)) {
        throw new Error(`non-finite value at ${vector.id}`);
      }
    }
  }
}

export function cosine(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) {
    return 0;
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export function scoreAll(vectors: Vector[], query: number[]): Array<{ id: string; score: number }> {
  return vectors.map((vector) => ({ id: vector.id, score: cosine(vector.values, query) }));
}
