// First to pass: reverse the lines of a file (Node 22, stdlib only).
//
// Brief route: the input path arrives as the first command-line
// argument and the reversed text goes to standard output.
// Grader route: no argument at all, the one file in /input named
// <id>.in is read and /output/<id>.out is written. Both routes
// funnel into the same byte transform below.
//
// The transform works on raw bytes and never decodes text.
// Only LF (byte 0A, U+000A) ends a line; a carriage return is
// ordinary line content wherever it stands, and so are VT, FF,
// U+0085, U+2028 and U+2029. Decoding would risk exactly the
// losses the brief forbids: readline drops a CR before an LF,
// and a default TextDecoder drops a leading U+FEFF. No byte of
// a multi-byte UTF-8 sequence can equal 0A, so scanning bytes
// for LF is safe for every script, BOM and NUL included.
//
// Line rules, byte for byte:
//   - empty input gives empty output (still written in grader mode)
//   - a trailing LF ends the last line; no empty line follows it
//   - a last line without an LF is still a line and gains one
//   - every line keeps exactly its bytes; output lines are
//     separated by one LF, with a final LF after the last line
//
// Performance: two linear passes. The first records each line's
// byte span [start, end) excluding its LF; the second copies
// the spans last-to-first into one pre-sized buffer. Nothing is
// unshifted, spliced, re-copied or written per line, so the
// 1,000,000-line cases stay comfortably inside their limits,
// and a single writeFileSync (or one stdout write) means the
// answer is fully written before the process ends.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const LF = 0x0a;

function reverseLines(bytes: Buffer): Buffer {
  if (bytes.length === 0) {
    return Buffer.alloc(0);
  }

  // Count lines first so the span tables can be typed arrays
  // of exactly the right size: on a 1,000,000-line file that
  // avoids growing two plain arrays entry by entry. The line
  // count is the LF count, plus one when a final line has no
  // LF after it.
  const endsWithLf = bytes[bytes.length - 1] === LF;
  let lineCount = endsWithLf ? 0 : 1;
  for (let i = 0; i < bytes.length; i++) {
    if (bytes[i] === LF) lineCount += 1;
  }

  // Span of every line. When the file ends in LF, lineStart
  // lands exactly on bytes.length and no extra span is added;
  // when it does not, the final partial line still gets its
  // span from the check after the loop.
  const starts = new Uint32Array(lineCount);
  const ends = new Uint32Array(lineCount);
  let lineStart = 0;
  let lineIndex = 0;
  for (let i = 0; i < bytes.length; i++) {
    if (bytes[i] === LF) {
      starts[lineIndex] = lineStart;
      ends[lineIndex] = i;
      lineIndex += 1;
      lineStart = i + 1;
    }
  }
  if (lineStart < bytes.length) {
    starts[lineIndex] = lineStart;
    ends[lineIndex] = bytes.length;
    lineIndex += 1;
  }
  if (lineIndex !== lineCount) {
    throw new Error(`internal error: counted ${lineCount} lines, spanned ${lineIndex}`);
  }

  // Second pass: copy spans in reverse into one buffer sized
  // up front. The answer is the input's size when the input
  // already ends in LF (each line keeps its one LF), and one
  // byte larger when the last line had no LF to keep.
  const out = Buffer.alloc(bytes.length + (endsWithLf ? 0 : 1));
  let at = 0;
  for (let line = starts.length - 1; line >= 0; line--) {
    at += bytes.copy(out, at, starts[line], ends[line]);
    out[at] = LF;
    at += 1;
  }
  if (at !== out.length) {
    throw new Error(`internal error: wrote ${at} of ${out.length} bytes`);
  }
  return out;
}

const argPath = process.argv[2];
if (argPath !== undefined) {
  process.stdout.write(reverseLines(readFileSync(argPath)));
} else {
  const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
  const outputDir =
    process.env.MAKEFUN_OUTPUT_DIR ?? process.env.OUTPUT_DIR ?? '/output';
  const inputName = readdirSync(inputDir).find((name) => name.endsWith('.in'));
  if (inputName === undefined) {
    throw new Error(`no .in file in ${inputDir}`);
  }
  const outputName = inputName.slice(0, -'.in'.length) + '.out';
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(
    join(outputDir, outputName),
    reverseLines(readFileSync(join(inputDir, inputName))),
  );
}
