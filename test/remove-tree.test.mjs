// B-039: a test's cleanup removes its temp folder even while a process it started still writes into it (ENOTEMPTY).
import test from 'node:test';
import assert from 'node:assert/strict';
import { removeTree } from './remove-tree.mjs';

const busy = () => Object.assign(new Error('ENOTEMPTY: directory not empty'), { code: 'ENOTEMPTY' });

test('removeTree retries a removal that fails with ENOTEMPTY until it succeeds', async () => {
  let calls = 0;
  await removeTree('/invented/folder', {
    rm: () => {
      if (++calls < 3) throw busy();
    },
    delay: 0,
  });
  assert.equal(calls, 3);
});

test('removeTree gives up with the last error when the folder never empties', async () => {
  let calls = 0;
  await assert.rejects(
    removeTree('/invented/folder', {
      rm: () => {
        calls++;
        throw busy();
      },
      attempts: 4,
      delay: 0,
    }),
    { code: 'ENOTEMPTY' },
  );
  assert.equal(calls, 4);
});

test('removeTree does not retry an error that is not ENOTEMPTY', async () => {
  let calls = 0;
  await assert.rejects(
    removeTree('/invented/folder', {
      rm: () => {
        calls++;
        throw Object.assign(new Error('EACCES'), { code: 'EACCES' });
      },
      delay: 0,
    }),
    { code: 'EACCES' },
  );
  assert.equal(calls, 1);
});
