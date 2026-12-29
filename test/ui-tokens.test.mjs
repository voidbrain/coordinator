// F-067-T03: the live index's screen is HTML in src/*.mjs; it takes its colours from Bricks' tokens (var(--bx-…)), never a
// literal colour (AGENTS.md, "A UI component or view"; the style guide's tokens).
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const src = fileURLToPath(new URL('../src', import.meta.url));
const read = (f) => readFileSync(join(src, f), 'utf8');
// a hex colour, or a colour function; not an HTML entity (&#123;) nor a word that merely starts with hex digits
export const LITERAL_COLOUR =
  /(?<![&\w])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])|\b(?:rgba?|hsla?|hwb|oklch|oklab|lab|lch)\(/i;

test('the screen and its helpers hold no literal colour', () => {
  // the files that write HTML or CSS (others name PRs as #435)
  const files = readdirSync(src).filter((f) => f.endsWith('.mjs') && /<(?:html|table|style)\b/.test(read(f)));
  assert.ok(files.includes('screen.mjs'));
  for (const f of files) assert.equal(LITERAL_COLOUR.test(read(f)), false, `${f} holds a literal colour`);
});

test('the pattern refuses a literal colour and lets tokens and entities through', () => {
  for (const bad of ['color: #fff;', 'background: #1a2B3c', 'color: rgb(1, 2, 3)', 'border: 1px solid hsl(0 0% 0%)'])
    assert.match(bad, LITERAL_COLOUR, bad);
  for (const ok of ['color: var(--bx-accent);', '&#123;', 'href="#top"', 'id="abc"'])
    assert.doesNotMatch(ok, LITERAL_COLOUR, ok);
});
