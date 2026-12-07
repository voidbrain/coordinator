// F-038-T01: the solution's macro-areas (docs/macro-areas.json): five owner-approved groups, each component area mapped
// as repo:area, else its repository's fallback. work_graph nodes carry the result; a node with neither is a problem.

export const MACRO_AREAS_FILE = 'docs/macro-areas.json';

const ID = /^[a-z][a-z0-9-]*$/;

/** The file's content, checked: { macroAreas: [{ id, title }], repositories: { repo: id }, areas: { 'repo:area': id } }. */
export function parseMacroAreas(text) {
  let v;
  try {
    v = JSON.parse(text);
  } catch {
    return { problem: 'the macro-areas file is not valid JSON' };
  }
  if (!v || !Array.isArray(v.macroAreas) || !v.macroAreas.length) return { problem: 'macroAreas must be a list' };
  const ids = new Set();
  for (const m of v.macroAreas) {
    if (!m || !ID.test(m.id ?? '') || typeof m.title !== 'string' || !m.title.trim() || ids.has(m.id))
      return { problem: `macro-area ${JSON.stringify(m?.id ?? m)} needs a unique id and a title` };
    ids.add(m.id);
  }
  const map = (obj, name, key) => {
    if (obj === undefined) return {};
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw Error(`${name} must be an object`);
    for (const [k, id] of Object.entries(obj)) {
      if (!key.test(k)) throw Error(`${name}: ${k} is not a valid key`);
      if (!ids.has(id)) throw Error(`${name}: ${k} names unknown macro-area ${id}`);
    }
    return { ...obj };
  };
  try {
    return {
      macroAreas: v.macroAreas.map(({ id, title }) => ({ id, title })),
      repositories: map(v.repositories, 'repositories', ID),
      areas: map(v.areas, 'areas', /^[a-z][a-z0-9-]*:[a-z][a-z0-9-]*$/),
    };
  } catch (e) {
    return { problem: e.message };
  }
}

/** The macro-area of a repository's area: its own entry, else the repository's, else null. */
export const macroAreaOf = (map, repo, area) => {
  const own = (o, k) => (o && Object.hasOwn(o, k) ? o[k] : null);
  return own(map?.areas, `${repo}:${area}`) ?? own(map?.repositories, repo);
};
