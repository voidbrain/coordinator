// B-030: one repository's rebuild in a worker thread, so the serving process keeps answering the read tools while
// git archive, readSnapshot and the health readers run synchronously. The worker copies the cache, builds the
// repository's rows into the copy and moves it over the cache (rebuildOne), so a read always sees the last built
// index. An aborted rebuild (the poller's rebuildMs bound) terminates its worker and removes its copy.
import { rmSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

export function rebuildInWorker(job, signal) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: job });
    let next = null;
    const stop = () => {
      worker.terminate();
      if (next) rmSync(next, { force: true });
      reject(signal.reason ?? Error('rebuild aborted'));
    };
    if (signal?.aborted) return stop();
    signal?.addEventListener('abort', stop, { once: true });
    worker.on('message', (m) => {
      if (m.next) next = m.next;
      else if (m.done) resolve();
      else if (m.error) reject(Error(m.error));
    });
    worker.on('error', reject);
    worker.on('exit', () => {
      signal?.removeEventListener('abort', stop);
      reject(Error('rebuild worker exited without an answer'));
    });
  });
}

if (!isMainThread && workerData?.b030) {
  const { db, data, s, merged, runs, token } = workerData;
  const [{ rebuildOne }, { buildFromClone, clonePath }, { addMerged }, { addRuns }] = await Promise.all([
    import('./live-index.mjs'),
    import('./clones.mjs'),
    import('./merged-prs.mjs'),
    import('./runs.mjs'),
  ]);
  try {
    await rebuildOne(db, async (file) => {
      parentPort.postMessage({ next: file });
      await buildFromClone(file, s, clonePath(data, s), { token });
      addMerged(file, s.repo, merged);
      addRuns(file, s.repo, runs);
    });
    parentPort.postMessage({ done: true });
  } catch (e) {
    parentPort.postMessage({ error: e.message });
  }
}
