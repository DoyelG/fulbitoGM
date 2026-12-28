import { defineConfig } from 'i18next-cli'

export default defineConfig({
  locales: ['es', 'en'],
  extract: {
    input: [
      'app/**/*.{ts,tsx}',
      'components/**/*.{ts,tsx}',
      'hooks/**/*.{ts,tsx}',
      'lib/**/*.{ts,tsx}',
      'contexts/**/*.{ts,tsx}',
    ],
    output: 'locales/{{language}}/translation.json',
    primaryLanguage: 'es',
    defaultNS: 'translation',
    keySeparator: false,
    nsSeparator: false,
    removeUnusedKeys: false,
    sort: false,
  },
  lint: {
    acceptedTags: ['Text', 'ThemedText', 'Button'],
    acceptedAttributes: ['title', 'label', 'placeholder', 'accessibilityLabel', 'accessibilityHint'],
  },
})
