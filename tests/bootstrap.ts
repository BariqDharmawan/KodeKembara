import type { Config } from '@japa/runner'
import { assert, runFailedTests, specReporter } from '@japa/preset-adonis'

export const plugins: Required<Config>['plugins'] = [assert(), runFailedTests()]

export const reporters: Required<Config>['reporters'] = [specReporter()]

export const runnerHooks: Pick<Required<Config>, 'setup' | 'teardown'> = {
  setup: [],
  teardown: [],
}
