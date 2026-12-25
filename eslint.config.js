import js from '@eslint/js'
import vue from 'eslint-plugin-vue'
import globals from 'globals'

export default [
  { ignores: ['dist', 'node_modules'] },
  js.configs.recommended,
  ...vue.configs['flat/essential'],
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      'vue/no-mutating-props': ['error', { shallowOnly: true }], // `run` es estado compartido de la partida
      'vue/multi-word-component-names': 'off',
      'no-restricted-syntax': ['error',
        { selector: 'FunctionDeclaration', message: 'Usar arrow functions.' },
        { selector: ':not(Property, MethodDefinition) > FunctionExpression', message: 'Usar arrow functions.' },
        { selector: 'CallExpression[callee.property.name=/^(then|catch)$/]', message: 'Usar async/await.' }],
    },
  },
]
