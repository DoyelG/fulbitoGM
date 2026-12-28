import { defineConfig } from 'i18next-cli'

export default defineConfig({
  locales: ['es', 'en'],
  extract: {
    input: ['src/**/*.{ts,tsx}'],
    output: 'src/locales/{{language}}/translation.json',
    primaryLanguage: 'es',
    defaultNS: 'translation',
    keySeparator: false,
    nsSeparator: false,
    removeUnusedKeys: false,
    sort: false,
  },
})
