import eslint from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import {
    defineConfigWithVueTs,
    vueTsConfigs
} from '@vue/eslint-config-typescript'
import tsEslint from 'typescript-eslint'
import stylistic from '@stylistic/eslint-plugin'
import importOrder from 'eslint-plugin-import-x'
import { createViteImportResolver } from 'eslint-import-resolver-vite'
import { defineFlatConfigs } from '@nuxt/eslint-config/flat'

import pluginTs from '@typescript-eslint/eslint-plugin'
import parserTs from '@typescript-eslint/parser'
import vueParser from 'vue-eslint-parser'

import type { Linter } from 'eslint'
import type { ModuleOptions } from '@nuxt/schema'

const defaultIgnores: Linter.Config = {
    name: 'default-ignores',
    ignores: ['src/types/typechain-types/factories/**', 'src/libs/abi/**', 'dist/', 'node_modules/', '.idea/']
}

const base: Linter.Config[] = [
    defaultIgnores,
    {}, // Needed for injecting Vite resolver config
    {
        ...eslint.configs.recommended,
        name: 'eslint-recommended'
    },
    {
        ...stylistic.configs.customize({
            quotes: 'single',
            commaDangle: 'never',
            indent: 4,
            semi: false
        }),
        name: 'stylistic-base'
    },
    importOrder.flatConfigs.recommended as Linter.Config,
    importOrder.flatConfigs.typescript as Linter.Config
]

export function NewViteVue(viteConfig: { resolve?: unknown }, additionalIgnores: string[]): Linter.Config[] {
    // @ts-expect-error Ignores exist on first item
    vueTSConfig[0].ignores.push(...additionalIgnores)

    vueTSConfig[1] = {
        name: 'vite-resolver',
        settings: {
            'import-x/resolver-next': [
                // eslint-disable-next-line @typescript-eslint/no-unsafe-call
                createViteImportResolver({
                    viteConfig: viteConfig // named export of the Vite config object.
                })
            ]
        }
    }

    // override some typescript rule settings
    const strictTypeCheckedRuleIndex = vueTSConfig.findIndex(it => it.name === 'typescript-eslint/strict-type-checked')

    if (strictTypeCheckedRuleIndex > -1 && vueTSConfig[strictTypeCheckedRuleIndex].rules) {
        vueTSConfig[strictTypeCheckedRuleIndex].rules['@typescript-eslint/restrict-template-expressions'] = [
            'error', {
                allow: [{ name: ['Error', 'URL', 'URLSearchParams'], from: 'lib' }],
                allowAny: true, // TODO fix once types from defineExposed inside AppTable are correctly parsed by eslint
                allowBoolean: true,
                allowNullish: true,
                allowNumber: true,
                allowRegExp: true,
                allowArray: true
            }
        ]
    }

    return defineConfigWithVueTs(vueTSConfig) as Linter.Config[]
}

const esLintConfigLintConfig: Linter.Config[] = [
    ...base,
    {
        files: ['*.ts'],
        name: 'stylistic-configuration',
        rules: {
            '@stylistic/array-bracket-newline': ['error', { multiline: true, minItems: null }],
            '@stylistic/array-bracket-spacing': 'error',
            '@stylistic/brace-style': ['error', '1tbs', { allowSingleLine: true }],
            '@stylistic/block-spacing': 'error',
            '@stylistic/comma-dangle': ['error', 'never'],
            '@stylistic/comma-spacing': 'error',
            '@stylistic/comma-style': 'error',
            '@stylistic/computed-property-spacing': 'error',
            '@stylistic/func-call-spacing': 'error',
            '@stylistic/implicit-arrow-linebreak': ['error', 'beside'],
            '@stylistic/keyword-spacing': 'error',
            '@stylistic/multiline-ternary': ['error', 'never'],
            '@stylistic/no-mixed-operators': 'error',
            '@stylistic/no-multiple-empty-lines': ['error', { max: 1, maxEOF: 1 }],
            '@stylistic/no-tabs': 'error',
            '@stylistic/no-whitespace-before-property': 'error',
            '@stylistic/nonblock-statement-body-position': 'error',
            '@stylistic/object-property-newline': ['error', { allowAllPropertiesOnSameLine: true }],
            '@stylistic/quote-props': ['error', 'consistent'],
            '@stylistic/space-before-blocks': 'error',
            '@stylistic/space-in-parens': 'error',
            '@stylistic/space-infix-ops': 'error',
            '@stylistic/space-unary-ops': 'error',
            '@stylistic/arrow-spacing': 'error',
            '@stylistic/no-confusing-arrow': 'error',
            '@stylistic/object-curly-spacing': ['error', 'always'],
            '@stylistic/object-curly-newline': ['error', { multiline: true, consistent: true }],
            '@stylistic/no-extra-parens': 'error',

            'no-undef': 'off',
            'import-x/no-named-as-default-member': 'off'
        }
    }
]

export function NewLintLinterConfig() {
    return tsEslint.config(tsEslint.configs.recommendedTypeChecked, tsEslint.configs.stylisticTypeChecked, esLintConfigLintConfig, {
        languageOptions: {
            parserOptions: {
                projectService: true,
                tsconfigRootDir: import.meta.dirname,
                project: ['tsconfig.json']
            }
        }
    }) as Linter.Config[]
}

const vueTSConfig: Linter.Config[] = [
    ...base,
    ...pluginVue.configs['flat/recommended'],
    {
        name: 'vue-ts',
        files: ['*.vue', '**/*.vue', '*.js', '**/*.js', '*.ts', '**/*.ts'],
        languageOptions: {
            parserOptions: {
                parser: tsEslint.parser,
                projectServer: true,
                extraFileExtensions: ['.vue'],
                project: ['tsconfig.json', 'tsconfig.app.json', 'tsconfig.node.json']
            }
        },
        rules: {
            // Disable no-console and no-debugger for development

            'no-console': process.env.NODE_ENV === 'production' ? ['error', { allow: ['error'] }] : 'off',
            'vue/no-console': process.env.NODE_ENV === 'production' ? ['error', { allow: ['error'] }] : 'off',

            'no-debugger': process.env.NODE_ENV === 'production' ? 'error' : 'off',
            'vue/no-debugger': process.env.NODE_ENV === 'production' ? 'error' : 'off',

            // Import order
            'import-x/order': [
                'error', {
                    'alphabetize': {
                        order: 'asc',
                        orderImportKind: 'asc',
                        caseInsensitive: true
                    },
                    'newlines-between': 'always-and-inside-groups'
                }
            ],

            // Best Practices
            'eqeqeq': 'error',
            'no-invalid-this': 'error',
            'no-return-assign': 'error',
            'no-unused-expressions': ['error', { allowTernary: true }],
            'no-useless-concat': 'error',
            'no-useless-return': 'error',
            'no-lonely-if': 'error',
            'no-unneeded-ternary': 'error',
            'no-constant-condition': 'error',

            // ES6
            'no-duplicate-imports': 'error',
            'no-var': 'error',
            'object-shorthand': 'error',
            'prefer-const': 'error',
            'prefer-template': 'error',

            // Variable
            'init-declarations': 'error',
            'no-use-before-define': 'error',

            // Stylistic Issues
            '@stylistic/array-bracket-newline': ['error', { multiline: true, minItems: null }],
            '@stylistic/array-bracket-spacing': 'error',
            '@stylistic/brace-style': ['error', '1tbs', { allowSingleLine: true }],
            '@stylistic/block-spacing': 'error',
            '@stylistic/comma-dangle': ['error', 'never'],
            '@stylistic/comma-spacing': 'error',
            '@stylistic/comma-style': 'error',
            '@stylistic/computed-property-spacing': 'error',
            '@stylistic/func-call-spacing': 'error',
            '@stylistic/implicit-arrow-linebreak': ['error', 'beside'],
            '@stylistic/keyword-spacing': 'error',
            '@stylistic/multiline-ternary': ['error', 'never'],
            '@stylistic/no-mixed-operators': 'error',
            '@stylistic/no-multiple-empty-lines': ['error', { max: 1, maxEOF: 1 }],
            '@stylistic/no-tabs': 'error',
            '@stylistic/no-whitespace-before-property': 'error',
            '@stylistic/nonblock-statement-body-position': 'error',
            '@stylistic/object-property-newline': ['error', { allowAllPropertiesOnSameLine: true }],
            '@stylistic/quote-props': ['error', 'consistent'],
            '@stylistic/space-before-blocks': 'error',
            '@stylistic/space-in-parens': 'error',
            '@stylistic/space-infix-ops': 'error',
            '@stylistic/space-unary-ops': 'error',
            '@stylistic/arrow-spacing': 'error',
            '@stylistic/no-confusing-arrow': 'error',
            '@stylistic/object-curly-spacing': ['error', 'always'],
            '@stylistic/object-curly-newline': ['error', { multiline: true, consistent: true }],
            '@stylistic/no-extra-parens': 'error',

            'vue/array-bracket-newline': ['error', { multiline: true, minItems: null }],
            'vue/array-bracket-spacing': 'error',
            'vue/brace-style': ['error', '1tbs', { allowSingleLine: true }],
            'vue/block-spacing': 'error',
            'vue/comma-dangle': ['error', 'never'],
            'vue/comma-spacing': 'error',
            'vue/comma-style': 'error',
            'vue/func-call-spacing': 'error',
            'vue/keyword-spacing': 'error',
            'vue/multiline-ternary': ['error', 'never'],
            'vue/object-property-newline': ['error', { allowAllPropertiesOnSameLine: true }],
            'vue/quote-props': ['error', 'consistent'],
            'vue/space-in-parens': 'error',
            'vue/space-infix-ops': 'error',
            'vue/space-unary-ops': 'error',
            'vue/arrow-spacing': 'error',
            'vue/object-curly-spacing': ['error', 'always'],
            'vue/object-curly-newline': ['error', { multiline: true, consistent: true }],
            'vue/no-extra-parens': 'error',
            'vue/first-attribute-linebreak': [
                'error', {
                    'singleline': 'ignore',
                    'multiline': 'below'
                }
            ],

            // Vue
            '@stylistic/space-before-function-paren': ['error', 'never'],
            'space-before-function-paren': ['error', 'never'],
            'vue/script-indent': ['error', 4, { baseIndent: 1, switchCase: 1 }],
            'vue/html-indent': [
                'error', 4, {
                    attribute: 1,
                    baseIndent: 1,
                    closeBracket: 0,
                    alignAttributesVertically: true
                }
            ],
            'vue/attribute-hyphenation': ['error', 'never'],
            'vue/max-attributes-per-line': [
                'error', {
                    singleline: {
                        max: 4
                    },
                    multiline: {
                        max: 1
                    }
                }
            ],
            'vue/multi-word-component-names': 'off',
            'vue/block-lang': [
                'error', {
                    'script': {
                        'lang': 'ts'
                    }
                }
            ],
            'vue/block-order': [
                'error', {
                    'order': ['template', 'script', 'style']
                }
            ],
            'vue/component-api-style': 'error',
            'vue/define-emits-declaration': 'error',
            'vue/component-name-in-template-casing': ['error', 'PascalCase'],

            'vue/no-irregular-whitespace': 'error',
            // 'vue/sort-keys': ['error', 'asc'],
            'vue/order-in-components': ['error'],
            'vue/define-props-declaration': ['error', 'runtime'],
            'vue/no-useless-concat': 'error',
            'vue/no-constant-condition': 'error',
            'vue/prefer-use-template-ref': 'error',
            '@typescript-eslint/no-unused-vars': [
                'error', {
                    'vars': 'all',
                    'args': 'after-used',
                    'caughtErrors': 'none'
                }
            ],
            '@typescript-eslint/no-explicit-any': [
                'error', {
                    'fixToUnknown': true
                }
            ],

            '@typescript-eslint/no-floating-promises': [
                'error', {
                    allowForKnownSafeCalls: [{ from: 'file', name: 'push' }]
                }
            ],
            '@typescript-eslint/restrict-template-expressions': ['error'],

            '@stylistic/indent': ['off'] // Disabled here, because it's enabled only for files other than *.vue

        }

    },
    vueTsConfigs.strictTypeChecked,
    vueTsConfigs.stylistic,
    {
        name: 'ident-except-vue',
        rules: {
            '@stylistic/indent': ['error', 4, { 'SwitchCase': 1 }]
        },
        ignores: ['**/*.vue']
    }
]

export default vueTSConfig

export function NewNuxtConfig(withNuxt: typeof defineFlatConfigs) {
    // @ts-expect-error Black magic
    return withNuxt().replace('nuxt/typescript/setup', {
        name: 'nuxt/typescript/setup',
        plugins: { '@typescript-eslint': pluginTs }
    })
        .replace('nuxt/typescript/rules', {
            name: 'nuxt/typescript/rules',
            files: ['**/*.ts', '**/*.mts', '**/*.cts', '**/*.vue'],
            languageOptions: {
                parser: vueParser,
                parserOptions: {
                    parser: parserTs,
                    sourceType: 'module',
                    extraFileExtensions: ['.vue'],
                    projectService: true,
                    tsconfigRootDir: import.meta.dirname
                }
            },
            rules: {
                ...tsEslint.config(eslint.configs.recommended, tsEslint.configs.strictTypeChecked, tsEslint.configs.stylisticTypeChecked)
                    .map(c => c.rules).reduce((a, b) => ({ ...a, ...b }), {})
            }
        })
        .override('nuxt/stylistic', {
            rules: {
                '@stylistic/array-bracket-newline': ['error', { multiline: true, minItems: null }],
                '@stylistic/array-bracket-spacing': 'error',
                '@stylistic/brace-style': ['error', '1tbs', { allowSingleLine: true }],
                '@stylistic/block-spacing': 'error',
                '@stylistic/comma-dangle': ['error', 'never'],
                '@stylistic/comma-spacing': 'error',
                '@stylistic/comma-style': 'error',
                '@stylistic/computed-property-spacing': 'error',
                '@stylistic/func-call-spacing': 'error',
                '@stylistic/implicit-arrow-linebreak': ['error', 'beside'],
                '@stylistic/keyword-spacing': 'error',
                '@stylistic/multiline-ternary': ['error', 'never'],
                '@stylistic/no-mixed-operators': 'error',
                '@stylistic/no-multiple-empty-lines': ['error', { max: 1, maxEOF: 1 }],
                '@stylistic/no-tabs': 'error',
                '@stylistic/no-whitespace-before-property': 'error',
                '@stylistic/nonblock-statement-body-position': 'error',
                '@stylistic/object-property-newline': ['error', { allowAllPropertiesOnSameLine: true }],
                '@stylistic/quote-props': ['error', 'consistent'],
                '@stylistic/space-before-blocks': 'error',
                '@stylistic/space-in-parens': 'error',
                '@stylistic/space-infix-ops': 'error',
                '@stylistic/space-unary-ops': 'error',
                '@stylistic/arrow-spacing': 'error',
                '@stylistic/no-confusing-arrow': 'error',
                '@stylistic/object-curly-spacing': ['error', 'always'],
                '@stylistic/object-curly-newline': ['error', { multiline: true, consistent: true }],
                '@stylistic/no-extra-parens': 'error',

                '@stylistic/indent': ['off']
            }
        })
        .override('nuxt/vue/rules', {
            rules: {
                'vue/array-bracket-newline': ['error', { multiline: true, minItems: null }],
                'vue/array-bracket-spacing': 'error',
                'vue/brace-style': ['error', '1tbs', { allowSingleLine: true }],
                'vue/block-spacing': 'error',
                'vue/comma-dangle': ['error', 'never'],
                'vue/comma-spacing': 'error',
                'vue/comma-style': 'error',
                'vue/func-call-spacing': 'error',
                'vue/keyword-spacing': 'error',
                'vue/multiline-ternary': ['error', 'never'],
                'vue/object-property-newline': ['error', { allowAllPropertiesOnSameLine: true }],
                'vue/quote-props': ['error', 'consistent'],
                'vue/space-in-parens': 'error',
                'vue/space-infix-ops': 'error',
                'vue/space-unary-ops': 'error',
                'vue/arrow-spacing': 'error',
                'vue/object-curly-spacing': ['error', 'always'],
                'vue/object-curly-newline': ['error', { multiline: true, consistent: true }],
                'vue/no-extra-parens': 'error',
                'vue/first-attribute-linebreak': [
                    'error', {
                        'singleline': 'ignore',
                        'multiline': 'below'
                    }
                ],

                // Vue
                'vue/script-indent': ['error', 4, { baseIndent: 1, switchCase: 1 }],
                'vue/html-indent': [
                    'error', 4, {
                        attribute: 1,
                        baseIndent: 1,
                        closeBracket: 0,
                        alignAttributesVertically: true
                    }
                ],
                'vue/attribute-hyphenation': ['error', 'never'],
                'vue/max-attributes-per-line': [
                    'error', {
                        singleline: {
                            max: 4
                        },
                        multiline: {
                            max: 1
                        }
                    }
                ],
                'vue/multi-word-component-names': 'off',
                'vue/block-lang': [
                    'error', {
                        'script': {
                            'lang': 'ts'
                        }
                    }
                ],
                'vue/block-order': [
                    'error', {
                        'order': ['template', 'script', 'style']
                    }
                ],
                'vue/component-api-style': 'error',
                'vue/define-emits-declaration': 'error',
                'vue/component-name-in-template-casing': ['error', 'PascalCase'],

                'vue/no-irregular-whitespace': 'error',
                'vue/order-in-components': ['error'],
                'vue/define-props-declaration': ['error', 'runtime'],
                'vue/no-useless-concat': 'error',
                'vue/no-constant-condition': 'error',
                'vue/prefer-use-template-ref': 'error',

                'vue/no-unused-properties': [
                    'error', {
                        'groups': ['props'],
                        'deepData': false,
                        'ignorePublicMembers': false,
                        'unreferencedOptions': []
                    }
                ]
            }
        })
        .override('nuxt/typescript/rules', {
            rules: {
                '@typescript-eslint/no-unused-vars': [
                    'error', {
                        'vars': 'all',
                        'args': 'after-used',
                        'caughtErrors': 'none'
                    }
                ],
                '@typescript-eslint/no-explicit-any': [
                    'error', {
                        'fixToUnknown': true
                    }
                ],

                '@typescript-eslint/no-floating-promises': [
                    'error', {
                        allowForKnownSafeCalls: [{ from: 'file', name: 'push' }]
                    }
                ],
                '@typescript-eslint/restrict-template-expressions': ['error']
            }
        })
        .append({
            ignores: ['**/*.vue'],
            rules: {
                '@stylistic/indent': ['error']
            }
        })
}

export const NuxtESLintConfig: Partial<ModuleOptions> = {
    config: {
        stylistic: {
            flat: true,
            quotes: 'single',
            commaDangle: 'never',
            indent: 4,
            semi: false
        },
        typescript: {
            strict: true
        }
    }
}
