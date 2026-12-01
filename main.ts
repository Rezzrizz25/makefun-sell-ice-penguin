// Sell Ice to a Penguin in One Line
//
// A one-line entry for the make.fun "Sell Ice to a Penguin in One Line"
// bounty. The program does exactly one job: it validates the entry line
// and drops it into the output directory the harness provides, so the
// grader can read it back from entry.txt.
//
// FINAL — the "free ice is worthless" angle: the penguin already stands
// on free ice, so the pitch turns that into the reason to buy — free is
// exactly why no penguin respects it, while this cube is limited-edition,
// glacier-aged, and the emperor penguins are already queuing. It closes
// with scarcity ("One left. Yours?") instead of trailing off, spends all
// of its characters on setup and turn, and sidesteps the snow, cold and
// fish jokes the judge warns a hundred other lines will reach for.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

// The entry itself. One sentence, one line. This exact wording is the
// submission — do not rephrase it, shorten it, or split it.
const ENTRY =
  "Sir, the ice under your feet is free, which is exactly why no penguin respects it — this cube is limited-edition, glacier-aged, and the emperor penguins are already queuing. One left. Yours?";

// A one-liner has to stay a one-liner. The gate allows 1 to 199
// characters, so anything longer is rejected outright.
const MAX_ENTRY_CHARS = 199;

// The file the harness reads. Its name is fixed by the bounty contract.
const OUTPUT_FILENAME = "entry.txt";

// Anything that makes the entry invalid aborts the run with a message on
// stderr and a non-zero exit, instead of writing a bad file and hoping
// nobody notices.
function abort(reason) {
  console.error(`entry rejected: ${reason}`);
  process.exit(1);
}

// The harness hands us the output directory through the environment. If
// it is missing we have nowhere honest to put the file, so stop here.
function outputDirectory() {
  const dir = process.env.MAKEFUN_OUTPUT_DIR;
  if (dir === undefined || dir.trim() === "") {
    abort("MAKEFUN_OUTPUT_DIR is not set");
  }
  return resolve(dir);
}

// A pitch delivered as a paragraph is not a one-liner. The entry must
// be a single line with no line breaks smuggled inside it.
function requireSingleLine(text) {
  if (text.includes("\n") || text.includes("\r")) {
    abort("entry must be a single line");
  }
}

// Length is part of the format: too long and the line stops being a
// one-liner, too short (or empty) and there is no pitch at all.
function requireSensibleLength(text) {
  if (text.length === 0) {
    abort("entry is empty");
  }
  if (text.length > MAX_ENTRY_CHARS) {
    abort(`entry is ${text.length} chars, over the ${MAX_ENTRY_CHARS} limit`);
  }
  if (text !== text.trim()) {
    abort("entry has leading or trailing whitespace");
  }
}

// Every guard in one place, so the order they run in is obvious.
function validate(text) {
  requireSingleLine(text);
  requireSensibleLength(text);
}

// Write the file, then read it back and compare byte for byte. A write
// that silently lands wrong is worse than a crash, so the round-trip
// check is part of the program, not an afterthought.
function publish(text, dir) {
  mkdirSync(dir, { recursive: true });
  const target = join(dir, OUTPUT_FILENAME);
  writeFileSync(target, text, "utf8");
  const roundTripped = readFileSync(target, "utf8");
  if (roundTripped !== text) {
    abort("entry.txt did not round-trip byte for byte");
  }
  if (!existsSync(target)) {
    abort("entry.txt is missing after writing");
  }
  return target;
}

function main() {
  validate(ENTRY);
  const target = publish(ENTRY, outputDirectory());
  console.log(`wrote ${ENTRY.length}-char entry to ${target}`);
}

main();
