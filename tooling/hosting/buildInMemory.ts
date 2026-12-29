import { join } from 'node:path'
import { build } from 'vite'

const ROOT = join(import.meta.dirname, '..', '..')

// A cold build of the app: far above what it takes, far below a hang.
export const VITE_TIMEOUT_MS = 60_000

const decode = (source: string | Uint8Array): string =>
  typeof source === 'string' ? source : new TextDecoder().decode(source)

// What the real configuration emits, for the tests that read what a deploy serves.
export async function buildAssetsInMemory(): Promise<Map<string, string>> {
  const result = await build({
    root: ROOT,
    configFile: join(ROOT, 'vite.config.ts'),
    logLevel: 'silent',
    build: { write: false },
  })
  const assets = new Map<string, string>()
  for (const output of Array.isArray(result) ? result : [result]) {
    if (!('output' in output)) throw new Error('vite build returned a watcher instead of its output')
    for (const chunk of output.output) {
      if (chunk.type === 'asset') assets.set(chunk.fileName, decode(chunk.source))
    }
  }
  return assets
}
