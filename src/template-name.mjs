// B-055-T03: which template a project follows, so its latest release can be named.
/** The owner/name of the template a project follows: written as such, or as an object with its GitHub address. */
export function templateOf(harness) {
  const t = harness?.template;
  if (typeof t === 'string') return t || null;
  return /^https:\/\/github\.com\/([^/]+\/[^/]+?)(?:\.git)?\/?$/.exec(t?.repo ?? '')?.[1] ?? null;
}
