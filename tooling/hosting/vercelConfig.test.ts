import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

interface HeaderRule {
  source: string
  headers: { key: string; value: string }[]
}

interface VercelConfig {
  headers: HeaderRule[]
}

const ROOT = join(import.meta.dirname, '..', '..')
const config = JSON.parse(readFileSync(join(ROOT, 'vercel.json'), 'utf8')) as VercelConfig

const headerOf = (source: string, key: string): string | undefined =>
  config.headers.find((rule) => rule.source === source)?.headers.find((header) => header.key === key)?.value

const IMMUTABLE = 'public, max-age=31536000, immutable'

describe('vercel.json', () => {
  it('serves the content-hashed assets from /assets/ as immutable', () => {
    expect(headerOf('/assets/(.*)', 'Cache-Control')).toBe(IMMUTABLE)
  })

  it('keeps the local artwork and sounds for a year, since a path always carries the same file', () => {
    expect(headerOf('/pokemon/(.*)', 'Cache-Control')).toBe(IMMUTABLE)
    expect(headerOf('/sounds/(.*)', 'Cache-Control')).toBe(IMMUTABLE)
  })

  it('revalidates the HTML shells, so a deploy reaches the browser', () => {
    expect(headerOf('/index.html', 'Cache-Control')).toBe('public, max-age=0, must-revalidate')
    expect(headerOf('/404.html', 'Cache-Control')).toBe('public, max-age=0, must-revalidate')
  })

  it('lets the browser reuse the agent files for a short window', () => {
    for (const source of ['/robots.txt', '/sitemap.xml', '/llms.txt']) {
      expect(headerOf(source, 'Cache-Control')).toBe('public, max-age=120')
    }
  })
})
