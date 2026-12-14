import { createFsdConfig } from './eslint-fsd-preset.js'

// The lint of the layers is the preset of the template (eslint-fsd-preset.js, which is not edited here).
// What this product changes is an option: tsconfig.json declares its alias, and the PWA plugin writes dev-dist.
export default createFsdConfig({ tsconfigPath: 'tsconfig.json', extraIgnores: ['dev-dist'] })
