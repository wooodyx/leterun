import js from '@eslint/js'
import vue from 'eslint-plugin-vue'
import globals from 'globals'

/* Regla 3 de CLAUDE.md: una cadena if / else if que compara el mismo valor contra 3 o más casos */
const preferSwitch = {
  meta: { type: 'suggestion', schema: [], messages: { use: '`{{ value }}` se compara contra {{ n }} casos: usar switch u objeto de lookup.' } },
  create: ({ sourceCode, report }) => {
    const fixed = n => n.type === 'Literal' || (n.type === 'TemplateLiteral' && !n.expressions.length)
    /* los valores comparados en una condición: `a === 1 || a === 2` son dos casos de `a` */
    const compared = (test) => {
      if (test.type === 'LogicalExpression' && test.operator === '||') return [...compared(test.left), ...compared(test.right)]
      if (test.type !== 'BinaryExpression' || !/^===?$/.test(test.operator)) return []
      if (fixed(test.right)) return [sourceCode.getText(test.left)]
      return fixed(test.left) ? [sourceCode.getText(test.right)] : []
    }
    return {
      IfStatement: (node) => {
        if (node.parent.type === 'IfStatement' && node.parent.alternate === node) return
        if (node.alternate?.type !== 'IfStatement') return
        const cases = {}
        for (let n = node; n?.type === 'IfStatement'; n = n.alternate) for (const value of compared(n.test)) cases[value] = (cases[value] || 0) + 1
        for (const [value, n] of Object.entries(cases)) if (n >= 3) report({ node, messageId: 'use', data: { value, n } })
      },
    }
  },
}

export default [
  { ignores: ['dist', 'node_modules', 'public'] },
  js.configs.recommended,
  ...vue.configs['flat/essential'],
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    plugins: { leterun: { rules: { 'prefer-switch': preferSwitch } } },
    rules: {
      'leterun/prefer-switch': 'error',
      'vue/no-mutating-props': ['error', { shallowOnly: true }], // `run` es estado compartido de la partida
      'vue/multi-word-component-names': 'off',
      'no-restricted-syntax': ['error',
        { selector: 'FunctionDeclaration', message: 'Usar arrow functions.' },
        { selector: ':not(Property, MethodDefinition) > FunctionExpression', message: 'Usar arrow functions.' },
        { selector: 'CallExpression[callee.property.name=/^(then|catch)$/]', message: 'Usar async/await.' }],
    },
  },
]
