// B-039: removes a test's temp folder. A process the test started (a rebuild worker, git) can still write into it
// after its parent was killed, so a removal that fails with ENOTEMPTY is retried.
import { rmSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

export async function removeTree(path, { rm = rmSync, attempts = 20, delay = 100 } = {}) {
  for (let i = 1; ; i++) {
    try {
      return rm(path, { recursive: true, force: true });
    } catch (e) {
      if (e.code !== 'ENOTEMPTY' || i >= attempts) throw e;
      await sleep(delay);
    }
  }
}
