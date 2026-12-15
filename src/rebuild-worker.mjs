// B-030: one repository's rebuild in a worker thread, so the serving process keeps answering the read tools while
// git archive, readSnapshot and the health readers run synchronously. The worker copies the cache, builds the
// repository's rows into the copy and moves it over the cache (rebuildOne), so a read always sees the last built
// index. An aborted rebuild (the poller's rebuildMs bound) terminates its worker; any stopped rebuild removes its copy (B-033).
import { randomUUID } from 'node:crypto';
import { rmSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

export function rebuildInWorker(job, signal) {
  return new Promise((resolve, reject) => {
    // The copy's name is chosen here, so an abort removes it even when it comes during the copy.
    const next = `${job.db}.${randomUUID()}.next`;
    const worker = new Worker(new URL(import.meta.url), { workerData: { ...job, next } });
    const stop = () => {
      worker.terminate();
      reject(signal.reason ?? Error('rebuild aborted'));
    };
    if (signal?.aborted) return stop();
    signal?.addEventListener('abort', stop, { once: true });
    worker.on('message', (m) => {
      if (m.done) {
        resolve();
        worker.terminate();
      } else if (m.error) {
        reject(Error(m.error));
        worker.terminate();
      }
    });
    worker.on('error', reject);
    // B-033: the copy goes once the worker has ended, however it ended (answer, abort or a crash); after a finished
    // rebuild it has already been moved over the cache, so there is nothing left to remove.
    worker.on('exit', () => {
      signal?.removeEventListener('abort', stop);
      for (const f of [next, `${next}-journal`]) rmSync(f, { force: true });
      reject(Error('rebuild worker exited without an answer'));
    });
  });
}

if (!isMainThread && workerData?.b030) {
  const { db, data, s, merged, runs, token, next } = workerData;
  const [{ rebuildOne }, { buildFromClone, clonePath }, { addMerged }, { addRuns }] = await Promise.all([
    import('./live-index.mjs'),
    import('./clones.mjs'),
    import('./merged-prs.mjs'),
    import('./runs.mjs'),
  ]);
  try {
    await rebuildOne(
      db,
      async (file) => {
        await buildFromClone(file, s, clonePath(data, s), { token });
        addMerged(file, s.repo, merged);
        addRuns(file, s.repo, runs);
      },
      next,
    );
    parentPort.postMessage({ done: true });
  } catch (e) {
    parentPort.postMessage({ error: e.message });
  }
}
