// F-046-T01 (owner 2026-12-14, "F-142 all"; project-harness:F-142's join-the-ecosystem checklist): a new repository
// joins the solution with one command instead of a hand edit of .solution.json. This module only validates and
// rewrites the manifest; tools/solution-add.mjs writes it. The rules mirror tools/solution.mjs check, which stays the
// judge: an ID of lowercase letters, digits and hyphens, one entry per repository, a short emoji, a skip with its reason.
const NAME = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

export function addRepository(manifest, { repository, emoji, skip, reason }) {
  const refuse = (message) => ({ ok: false, message });
  if (!NAME.test(repository ?? '')) return refuse(`${repository ?? '(none)'}: write the repository as owner/name`);
  const name = repository.split('/')[1],
    id = name.toLowerCase(),
    repositories = manifest.repositories ?? [];
  if (!/^[a-z][a-z0-9-]*$/.test(id))
    return refuse(`${repository}: its ID ${id} must start with a letter and hold only letters, digits and hyphens`);
  if (name.length > 40) return refuse(`${repository}: the name is its label, at most 40 characters`);
  if ([manifest, ...repositories].some((r) => r.repository?.toLowerCase() === repository.toLowerCase()))
    return refuse(`${repository} is already in the manifest`);
  if (id === (manifest.id ?? 'solution') || repositories.some((r) => r.id === id))
    return refuse(`${repository}: the ID ${id} is already taken in the manifest`);
  if (emoji !== undefined && (!emoji.trim() || emoji.length > 16)) return refuse('emoji must be a short string');
  if ((skip === undefined) !== (reason === undefined)) return refuse('--skip and --reason go together');
  const assets = manifest.sharedAssets ?? [];
  if (skip !== undefined) {
    if (!assets.some((a) => a.id === skip)) return refuse(`unknown shared asset ${skip}`);
    if (!reason.trim()) return refuse(`the skip of ${skip} needs its reason`);
  }
  const entry = {
    id,
    repository,
    path: `../${name}`,
    ref: 'main',
    backlog: 'docs/BACKLOG.md',
    archives: [],
    ...(emoji === undefined ? {} : { emoji }),
    label: name,
  };
  return {
    ok: true,
    id,
    manifest: {
      ...manifest,
      repositories: [...repositories, entry],
      ...(skip === undefined
        ? {}
        : {
            sharedAssets: assets.map((a) =>
              a.id === skip ? { ...a, skips: [...(a.skips ?? []), { component: id, reason: reason.trim() }] } : a,
            ),
          }),
    },
  };
}
