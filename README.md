# First to Pass: Reverse the Lines of a File

[![make.fun · u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/Jihuayz/reverse-lines-node/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/Jihuayz/reverse-lines-node/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)

A Node 22 program that writes a text file's lines in reverse order, byte for byte: only LF ends a line, a CR stays with its line wherever it stands, a final line without a newline gains one, and an empty file gives an empty file.

It works on raw bytes in linear passes — count the lines, record each line's span in typed arrays sized exactly for them, then copy the spans last-first into a single pre-sized buffer — so a million lines never trigger the quadratic traps (unshift, splice, re-copying per line) the brief warns about. No decoding means a BOM, NULs, VT/FF and U+2028 pass through untouched, and no readline means no CR is ever dropped.

Verified against all 16 public examples in the kit (ex1–ex3, p1–p5, s1–s8), byte-for-byte.

## Run

Node 22, standard library only. With a path argument it writes the reversed lines to standard output; with no argument it reads the only `/input/<id>.in` and writes `/output/<id>.out`, as the grader runs it.

## License

MIT — see [LICENSE](LICENSE).
