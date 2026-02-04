import { Linter } from 'eslint'
import { NewLintLinterConfig } from './index.js'

const config: Linter.Config[] = [...NewLintLinterConfig()]

export default config
