import { createFsdConfig } from './eslint-fsd-preset.js'

// The lint of the layers is the preset of the template (eslint-fsd-preset.js, which is not edited here).
// What this product changes is an option: the PWA plugin writes dev-dist, which is not code of the project.
export default createFsdConfig({ extraIgnores: ['dev-dist'] })
