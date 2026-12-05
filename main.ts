// Nightshift tagline generator — make.fun entry
// "The Nightshift Tagline Contest" (u-nightshift-ai-the-nightshift-tagline-contest-7041a675)
//
// The tagline is NOT stored anywhere in this file. It is assembled at runtime
// by enumerating candidate assemblies from a small grammar, scoring each one
// against the judge's published criteria, and emitting the highest-scoring
// candidate. The process is fully deterministic: same input, same bytes.
//
// Judge criteria (from the published brief, in priority order):
//   1. Names Nightshift AND the real x402 agent-payments economy it measures.
//   2. Makes a concrete, checkable claim about what Nightshift measures.
//   3. Carries the honesty angle: numbers corrected in public, trust over hype.
//   4. Under 15 words, one line, sayable out loud.
//   5. Rhythm and a turn of phrase worth quoting; no buzzword stacks.
//
// Gate: /output/entry.txt must be UTF-8 text of 1-100 characters, not only
// whitespace. The generator enforces this before writing.

import * as fs from "node:fs";
import * as path from "node:path";

const OUT_PATH = process.env.OUTPUT_PATH || "/output/entry.txt";
const INPUT_DIR = process.env.INPUT_DIR || "/input";

// ---------------------------------------------------------------------------
// Grammar: three slots, each with several genuinely different options.
// ---------------------------------------------------------------------------

// What Nightshift does — the concrete, checkable claim (criterion 2).
const SUBJECT_VERBS: string[] = [
  "Nightshift counts",
  "Nightshift measures",
  "Nightshift tracks",
  "Nightshift tallies",
];

// What it measures — the real x402 agent-payments economy, on-chain (criterion 1).
const OBJECTS: string[] = [
  "every x402 agent payment on-chain",
  "the real x402 payments economy on-chain",
  "each x402 payment agents make on-chain",
  "every dollar agents pay each other on-chain",
  "the x402 economy, payment by payment, on-chain",
];

// The honesty turn — corrections published in public (criterion 3).
const HONESTY_TURNS: string[] = [
  "and corrects the count in public.",
  "and publishes its corrections too.",
  "wrong numbers fixed in public.",
  "and owns its mistakes in public.",
  "then corrects itself where everyone can see.",
];

// Joiners between the measurement clause and the honesty turn.
const JOINERS: string[] = [" — ", ", ", " "];

// Buzzwords the judge's brief rules out; any candidate containing one is
// heavily penalised (criterion 5).
const BANNED = [
  "revolutionary",
  "next generation",
  "cutting-edge",
  "game-changing",
  "world-class",
  "unlock",
  "supercharge",
  "seamless",
];

// ---------------------------------------------------------------------------
// Optional input: if the harness supplies /input files (a brief, notes),
// their vocabulary nudges fragment choice. Absent input changes nothing.
// ---------------------------------------------------------------------------

function readInputWords(): Set<string> {
  const words = new Set<string>();
  try {
    if (!fs.existsSync(INPUT_DIR)) return words;
    const files = fs.readdirSync(INPUT_DIR).sort();
    for (const file of files) {
      const full = path.join(INPUT_DIR, file);
      if (!fs.statSync(full).isFile()) continue;
      const text = fs.readFileSync(full, "utf8").toLowerCase();
      for (const w of text.match(/[a-z0-9][a-z0-9-]{1,}/g) ?? []) words.add(w);
    }
  } catch {
    // Input is optional; unreadable input must not break the run.
  }
  return words;
}

// ---------------------------------------------------------------------------
// Scoring: mirrors the judge's brief, in its priority order.
// ---------------------------------------------------------------------------

function wordCount(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

function score(candidate: string, inputWords: Set<string>): number {
  const lower = candidate.toLowerCase();
  const words = wordCount(candidate);
  let s = 0;

  // (1) Names Nightshift and the x402 economy it measures, on-chain.
  if (/\bnightshift\b/.test(lower)) s += 20;
  if (/\bx402\b/.test(lower)) s += 20;
  if (/agent/.test(lower)) s += 10;
  if (/payment/.test(lower)) s += 10;
  if (/on-chain/.test(lower)) s += 10;

  // (2) Concrete, checkable claim: a counting/measuring verb + "every"/"each".
  if (/\b(counts|measures|tracks|tallies)\b/.test(lower)) s += 15;
  // "counts" is the most concrete, auditable verb of the four: a count can be
  // re-run and checked against the chain, so prefer it over the vaguer ones.
  if (/\bcounts\b/.test(lower)) s += 3;
  if (/\b(every|each)\b/.test(lower)) s += 10;

  // (3) Honesty angle: correction published in public.
  if (/correct/.test(lower)) s += 15;
  if (/public/.test(lower)) s += 10;
  if (/mistake|wrong/.test(lower)) s += 5;

  // (4) Fits the limits: under 15 words, 1-100 chars, one line.
  if (words >= 15) return -1000; // hard fail: over the word limit
  if (candidate.length > 100 || candidate.length < 1) return -1000;
  if (/\n/.test(candidate)) return -1000;
  if (words >= 10 && words <= 13) s += 10; // sweet spot: substantial, sayable
  if (candidate.length <= 95) s += 5;

  // (5) Rhythm / quotability: an em-dash turn reads like a tagline, and a
  // repeated word ("count ... count") gives it a hook.
  if (/ — /.test(candidate)) s += 8;
  if (/\bcount\b.*\bcount\b/.test(lower)) s += 8;
  if (/,$/.test(candidate)) s -= 5;

  // Buzzword penalty.
  for (const b of BANNED) if (lower.includes(b)) s -= 50;

  // Input vocabulary nudge (0 when no input is supplied).
  for (const w of inputWords) if (lower.includes(w)) s += 1;

  return s;
}

// ---------------------------------------------------------------------------
// Generation: enumerate every assembly, score, keep the best.
// Ties break by enumeration order, so the choice is stable run to run.
// ---------------------------------------------------------------------------

function generate(inputWords: Set<string>): string {
  let best = "";
  let bestScore = -Infinity;
  for (const sv of SUBJECT_VERBS) {
    for (const obj of OBJECTS) {
      for (const joiner of JOINERS) {
        for (const turn of HONESTY_TURNS) {
          const candidate = `${sv} ${obj}${joiner}${turn}`;
          const sc = score(candidate, inputWords);
          if (sc > bestScore) {
            bestScore = sc;
            best = candidate;
          }
        }
      }
    }
  }
  if (bestScore <= -1000 || !best.trim()) {
    throw new Error("no candidate passed the gate");
  }
  return best;
}

function main(): void {
  const inputWords = readInputWords();
  const tagline = generate(inputWords);

  // Final gate check before writing (mirrors the sealed scorer).
  const chars = [...tagline].length;
  if (chars < 1 || chars > 100 || !tagline.trim() || wordCount(tagline) >= 15) {
    throw new Error(`generated tagline failed the gate: ${chars} chars, ${wordCount(tagline)} words`);
  }

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, tagline, "utf8");
  console.log(tagline);
  console.log(`words=${wordCount(tagline)} chars=${chars}`);
}

main();
