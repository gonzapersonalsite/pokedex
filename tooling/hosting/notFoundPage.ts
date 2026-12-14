import type { AgentFile } from '../agent-files/generate.ts'

// A static host answers an unknown path with this file and HTTP 404: the built shell, without the preload
// of the list's first artwork and asking not to be indexed where the shell names its canonical address.
export const buildNotFoundPage = (indexHtml: string): AgentFile => ({
  path: '/404.html',
  contentType: 'text/html; charset=utf-8',
  source: indexHtml
    .replace(/\s*<link\s+rel="preload"\s+as="image"[\s\S]*?\/>/, () => '')
    .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/, () => '<meta name="robots" content="noindex" />'),
})
