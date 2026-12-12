import { builtinModules } from 'node:module'
import js from '@eslint/js'
import { defineConfig } from 'eslint/config'
import eslintConfigPrettier from 'eslint-config-prettier/flat'
import reactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'
import tseslint from 'typescript-eslint'

const nodeModules = builtinModules.filter((name) => !name.startsWith('node:'))
const nodeImports = { regex: '^node:', message: 'Keep Node.js capabilities inside Main.' }
const systemModules = [
  nodeImports,
  { regex: '^(?:electron(?:/|$)|@electron/)', message: 'Keep Electron inside Main and Preload.' }
]
const reactModules = { regex: '^react(?:-dom)?(?:/|$)', message: 'Keep React inside Renderer.' }

function restrictedLayers(layers, message) {
  return { regex: `(?:^|/)(?:${layers.join('|')})(?:/|$)`, message }
}

export default defineConfig(
  { ignores: ['out/**', 'dist/**', 'coverage/**'] },
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    files: ['src/main/**/*.ts', 'electron.vite.config.ts', 'eslint.config.mjs'],
    languageOptions: { globals: globals.node }
  },
  {
    files: ['src/main/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            reactModules,
            restrictedLayers(['renderer', 'preload'], 'Share the contract through Shared.')
          ]
        }
      ]
    }
  },
  {
    files: ['src/preload/**/*.ts'],
    rules: {
      'no-restricted-globals': ['error', 'process', 'Buffer', 'require'],
      'no-restricted-imports': [
        'error',
        {
          paths: nodeModules,
          patterns: [
            nodeImports,
            reactModules,
            restrictedLayers(['main', 'renderer'], 'Share the contract through Shared.')
          ]
        }
      ]
    }
  },
  {
    files: ['src/renderer/**/*.{ts,tsx}'],
    extends: [reactHooks.configs.flat.recommended],
    languageOptions: { globals: globals.browser },
    rules: {
      'no-restricted-globals': ['error', 'process', 'Buffer', 'require', '__dirname', '__filename'],
      'no-restricted-imports': [
        'error',
        {
          paths: nodeModules,
          patterns: [
            ...systemModules,
            restrictedLayers(['main', 'preload'], 'Use the desktop API exposed on window.aside.')
          ]
        }
      ]
    }
  },
  {
    files: ['src/shared/**/*.ts'],
    rules: {
      'no-restricted-globals': [
        'error',
        'window',
        'document',
        'navigator',
        'process',
        'Buffer',
        'require'
      ],
      'no-restricted-imports': [
        'error',
        {
          paths: nodeModules,
          patterns: [
            ...systemModules,
            reactModules,
            restrictedLayers(['main', 'preload', 'renderer'], 'Shared must stay runtime agnostic.'),
            { group: ['@/**'], message: 'Shared cannot depend on the Renderer alias.' }
          ]
        }
      ]
    }
  },
  eslintConfigPrettier
)
