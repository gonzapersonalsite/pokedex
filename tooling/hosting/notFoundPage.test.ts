import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  POKEMON_CARD_IMAGE_SIZES,
  resolvePokemonArtwork,
  resolvePokemonArtworkSrcSet,
} from '../../src/entities/pokemon/model.ts'
import { buildShell } from '../agent-files/shell.ts'
import { buildAssetsInMemory, VITE_TIMEOUT_MS } from './buildInMemory.ts'
import { buildNotFoundPage } from './notFoundPage.ts'

// The real template and the real configuration: taking the page out of vite.config.ts turns the build case red.
const ROOT = join(import.meta.dirname, '..', '..')
const INDEX_HTML = readFileSync(join(ROOT, 'index.html'), 'utf8')

const metaContent = (html: string, name: string): string[] =>
  [...html.matchAll(new RegExp(`<meta\\s+name="${name}"\\s+content="([^"]*)"`, 'g'))].map((match) => match[1])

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
