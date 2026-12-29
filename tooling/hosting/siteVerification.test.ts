import { describe, expect, it } from 'vitest'
import { buildAssetsInMemory, VITE_TIMEOUT_MS } from './buildInMemory.ts'

// Public by design: Google hands it out to be read in the page.
const SEARCH_CONSOLE_TAG =
  '<meta name="google-site-verification" content="FZCNMW3NoqWjWTIpKodOET-ZUl_Eo0czDqsafB9YJ-I" />'

// Google only takes the tag from the head, and one inside a comment is no tag.
const headOf = (html: string): string => html.split('</head>')[0].replace(/<!--[\s\S]*?-->/g, '')

describe('Google Search Console verification', () => {
  it(
    'does_keep_the_tag_in_the_head_of_the_home_page_when_the_app_is_built',
    async () => {
      const assets = await buildAssetsInMemory()

      expect(headOf(assets.get('index.html') ?? '')).toContain(SEARCH_CONSOLE_TAG)
    },
    VITE_TIMEOUT_MS,
  )
})
