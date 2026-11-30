/**
 * Funniest Robot Vacuum Dating Bio — one line in which a robot vacuum
 * cleaner writes its own dating-app bio.
 *
 * Writes the chosen line deterministically to /output/entry.txt
 * (or $MAKEFUN_OUTPUT_DIR/entry.txt). Stdlib only, no network.
 *
 * The line (119 characters, one line, UTF-8):
 *   I map your whole apartment on the first date. Not creepy — just
 *   thorough. I already know about the sock under your bed.
 */

import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "I map your whole apartment on the first date. Not creepy — just thorough. I already know about the sock under your bed.";

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const OUTPUT_FILE = join(OUTPUT_DIR, "entry.txt");

/**
 * Remove only the CONTENTS of the directory, never the directory itself.
 *
 * The grader may run this with a root-owned output directory inside a
 * sticky parent, where deleting the directory itself fails with EPERM.
 * Nested directories are removed, symlinks are unlinked (never followed),
 * fifos and sockets are unlinked.
 */
function clearContents(directory: string): void {
  for (const name of readdirSync(directory)) {
    const path = join(directory, name);
    const mode = statSync(path, { throwIfNoEntry: false });
    if (mode === undefined) continue;
    if (mode.isDirectory() && !mode.isSymbolicLink()) {
      rmSync(path, { recursive: true, force: true });
    } else {
      unlinkSync(path);
    }
  }
}

function main(): number {
  // Mirror the competition gate in-program: 1-160 chars, single line,
  // not only whitespace, UTF-8.
  const text = LINE.trim();
  if (text.length < 1 || text.length > 160) {
    console.error(`entry must be 1-160 characters, got ${text.length}`);
    return 1;
  }
  if (text !== LINE || text.includes("\n") || text.trim() === "") {
    console.error("entry must be a single non-blank line");
    return 1;
  }

  // Only create the directory when it does not exist yet: the grader may
  // pre-create a root-owned output directory inside a sticky parent, and
  // creating parents we cannot write would fail even though the directory
  // itself is usable.
  try {
    statSync(OUTPUT_DIR);
  } catch {
    mkdirSync(OUTPUT_DIR, { recursive: true });
  }
  clearContents(OUTPUT_DIR);

  const data = Buffer.from(text + "\n", "utf-8");
  writeFileSync(OUTPUT_FILE, data);

  // Read back and verify byte for byte, then re-check the gate on the
  // decoded file content.
  const raw = readFileSync(OUTPUT_FILE);
  if (!raw.equals(data)) {
    console.error("verification failed: entry.txt differs");
    return 1;
  }
  const decoded = raw.toString("utf-8").replace(/\n$/, "");
  if (
    decoded.length < 1 ||
    decoded.length > 160 ||
    decoded.includes("\n") ||
    decoded.trim() === ""
  ) {
    console.error("verification failed: entry.txt fails the gate");
    return 1;
  }

  console.log(`wrote ${OUTPUT_FILE} (${text.length} characters)`);
  return 0;
}

process.exit(main());
