#!/usr/bin/env node
/**
 * Dice for the game master: real randomness, counted by the rules (Core Manual p.17).
 *   node gm/roll.mjs <dice> [--enh N] [--diff N] [--comp N] [--double 10|9]
 * 8+ is a hit, a 10 (or 9+ with --double 9) counts twice. Enhancement adds hits only if at least one die hits.
 */
import { randomInt } from "node:crypto";
const args = process.argv.slice(2);
const opt = (name, d) => { const i = args.indexOf(`--${name}`); return i < 0 ? d : Number(args[i + 1]); };
const dice = Math.max(0, Math.trunc(Number(args[0]) || 0));
const enh = opt("enh", 0), diff = opt("diff", 1), comp = opt("comp", 0), dbl = opt("double", 10);
const rolled = Array.from({ length: dice }, () => randomInt(1, 11));
const diceHits = rolled.reduce((n, d) => n + (d >= dbl ? 2 : d >= 8 ? 1 : 0), 0);
const hits = diceHits > 0 ? diceHits + enh : 0;
const extra = hits - diff;
console.log(JSON.stringify({ rolled: rolled.sort((a, b) => b - a), diceHits, enhancement: diceHits > 0 ? enh : 0, hits, difficulty: diff, success: extra >= 0, extra: Math.max(0, extra), complication: comp }));
