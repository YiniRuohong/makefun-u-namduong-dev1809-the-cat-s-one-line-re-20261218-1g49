import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { SENTENCE } from "./sentence.ts";

export const MIN_CHARS = 1;
export const MAX_CHARS = 199;

export type Verdict = { ok: boolean; reason: string };

export function validate(text: string): Verdict {
  const length = text.length;
  if (length < MIN_CHARS) return { ok: false, reason: "empty" };
  if (length > MAX_CHARS) return { ok: false, reason: "over 199 characters" };
  if (text.trim() !== text) return { ok: false, reason: "leading or trailing whitespace" };
  if (text.includes("\n") || text.includes("\r")) return { ok: false, reason: "not a single line" };
  return { ok: true, reason: "ok" };
}

export function assertSentence(text: string): void {
  const verdict = validate(text);
  if (!verdict.ok) throw new Error(`sentence rejected: ${verdict.reason}`);
  if (text.trimEnd() !== text) throw new Error("sentence rejected: trailing whitespace");
  if (text.length < MIN_CHARS || text.length > MAX_CHARS) {
    throw new Error("sentence rejected: length must be 1-199 characters");
  }
}

function writeEntry(text: string, outPath: string): string {
  const target = resolve(outPath);
  const verdict = validate(text);
  if (!verdict.ok) throw new Error(`refusing to write entry: ${verdict.reason}`);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, `${text}\n`, "utf8");
  return target;
}

function main(): void {
  assertSentence(SENTENCE);
  const target = writeEntry(SENTENCE, process.env.MAKEFUN_OUTPUT ?? "/output/entry.txt");
  console.log(`wrote ${target}`);
  console.log(`length: ${SENTENCE.length}`);
}

const invokedDirectly =
  process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly) main();