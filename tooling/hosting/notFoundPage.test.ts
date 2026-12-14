import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { build } from 'vite'
import { describe, expect, it } from 'vitest'
import {
  POKEMON_CARD_IMAGE_SIZES,
  resolvePokemonArtwork,
  resolvePokemonArtworkSrcSet,
} from '../../src/entities/pokemon/model.ts'
import { buildShell } from '../agent-files/shell.ts'
import { buildNotFoundPage } from './notFoundPage.ts'

// The real template and the real configuration: taking the page out of vite.config.ts turns the build case red.
const ROOT = join(import.meta.dirname, '..', '..')
const INDEX_HTML = readFileSync(join(ROOT, 'index.html'), 'utf8')
// A cold build of the app: far above what it takes, far below a hang.
const VITE_TIMEOUT_MS = 60_000

const metaContent = (html: string, name: string): string[] =>
  [...html.matchAll(new RegExp(`<meta\\s+name="${name}"\\s+content="([^"]*)"`, 'g'))].map((match) => match[1])

const decode = (source: string | Uint8Array): string =>
  typeof source === 'string' ? source : new TextDecoder().decode(source)

async function buildAssetsInMemory(): Promise<Map<string, string>> {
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

describe('buildNotFoundPage', () => {
  it('does_drop_the_artwork_preload_and_ask_not_to_be_indexed_when_the_page_is_built_from_the_shell', () => {
    const shell = buildShell(INDEX_HTML)

    const notFound = buildNotFoundPage(shell)

    expect(shell).toContain(`href="${resolvePokemonArtwork(1, '')}"`)
    expect(shell).toContain(`imagesrcset="${resolvePokemonArtworkSrcSet(1)}"`)
    expect(shell).toContain(`imagesizes="${POKEMON_CARD_IMAGE_SIZES}"`)
    expect(notFound.path).toBe('/404.html')
    expect(notFound.source).not.toContain('rel="preload"')
    expect(notFound.source).not.toContain('rel="canonical"')
    expect(metaContent(notFound.source, 'robots')).toEqual(['noindex'])
  })

  it(
    'does_emit_404_html_from_the_built_index_when_the_app_is_built',
    async () => {
      const assets = await buildAssetsInMemory()

      const index = assets.get('index.html') ?? ''
      expect(index).toContain('rel="canonical"')
      expect(assets.get('404.html')).toBe(buildNotFoundPage(index).source)
    },
    VITE_TIMEOUT_MS,
  )
})
