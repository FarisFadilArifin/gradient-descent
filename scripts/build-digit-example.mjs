import { execFileSync } from 'node:child_process'
import { digitExample } from '../src/digitSetup.ts'
execFileSync(
  'python',
  [
    '-c',
    digitExample +
      '\n' +
      "np.concatenate([v.ravel() for v in [W,b,V,c]]).astype('<f4').tofile('example.f32')",
  ],
  {
    cwd: new URL('../public/digits/', import.meta.url),
    stdio: 'inherit',
    env: { ...process.env, OPENBLAS_NUM_THREADS: '1' },
  },
)
