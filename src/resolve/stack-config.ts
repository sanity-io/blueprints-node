import {existsSync, mkdirSync, readFileSync, renameSync, writeFileSync} from 'node:fs'
import {dirname, resolve} from 'node:path'
import {cwd, pid, env as processEnv} from 'node:process'
import type {BlueprintsApiConfig} from '../index.js'
import type {ConfigSource, StackConfig, StackConfigFile, StackConfigUpdate, StackIdSources, StackIds} from './types.js'

const STACK_CONFIG_VERSION = 'v2025-05-08'

/**
 * The directory next to the blueprint file that holds the Stack config
 * @internal
 * @private
 * @category Resolve
 */
export const STACK_CONFIG_DIR = '.sanity'

/**
 * The file in {@link STACK_CONFIG_DIR} that holds the Stack ids
 * @internal
 * @private
 * @category Resolve
 */
export const STACK_CONFIG_FILE = 'blueprint.config.json'

const ID_KEYS: (keyof BlueprintsApiConfig)[] = ['organizationId', 'projectId', 'stackId']

/**
 * Read `.sanity/blueprint.config.json` from a blueprint directory
 * @param dir The blueprint directory. Defaults to the current working directory.
 * @returns The ids, `updatedAt`, and path of the file, or `undefined` when the file does not exist
 * @throws When the file exists and is not valid JSON
 * @internal
 * @private
 * @category Resolve
 */
export function readStackConfigFile(dir: string = cwd()): StackConfigFile | undefined {
  const configPath = resolve(dir, STACK_CONFIG_DIR, STACK_CONFIG_FILE)
  if (!existsSync(configPath)) return undefined
  return toStackConfigFile(configPath, parseConfigFile(configPath))
}

/**
 * Write `.sanity/blueprint.config.json` in a blueprint directory
 *
 * Merges the update into the existing file and keeps fields it does not name. A `null` value removes the field.
 * Sets `blueprintConfigVersion` and `updatedAt`. Replaces the file in one step.
 *
 * @example
 * ```ts
 * writeStackConfigFile(dir, {organizationId: 'o1', projectId: null, stackId: 'ST-abc123'})
 * ```
 * @param dir The blueprint directory
 * @param update The fields to set or remove
 * @returns The ids, `updatedAt`, and path of the written file
 * @throws When the existing file is not valid JSON
 * @internal
 * @private
 * @category Resolve
 */
export function writeStackConfigFile(dir: string, update: StackConfigUpdate): StackConfigFile {
  const configPath = resolve(dir, STACK_CONFIG_DIR, STACK_CONFIG_FILE)
  const existing = existsSync(configPath) ? parseConfigFile(configPath) : {}

  const merged: Record<string, unknown> = {...existing, ...update, blueprintConfigVersion: STACK_CONFIG_VERSION, updatedAt: Date.now()}
  const written = Object.fromEntries(Object.entries(merged).filter(([, value]) => value !== null && value !== undefined))

  mkdirSync(dirname(configPath), {recursive: true})
  const tempPath = `${configPath}.${pid}.tmp`
  writeFileSync(tempPath, `${JSON.stringify(written, null, 2)}\n`)
  renameSync(tempPath, configPath)

  return toStackConfigFile(configPath, written)
}

/**
 * Read the Stack ids from `SANITY_ORGANIZATION_ID`, `SANITY_PROJECT_ID`, and `SANITY_BLUEPRINT_STACK_ID`
 * @param env The environment to read. Defaults to `process.env`.
 * @internal
 * @private
 * @category Resolve
 */
export function stackIdsFromEnv(env: NodeJS.ProcessEnv = processEnv): StackIds {
  return pickIds({
    organizationId: env.SANITY_ORGANIZATION_ID,
    projectId: env.SANITY_PROJECT_ID,
    stackId: env.SANITY_BLUEPRINT_STACK_ID,
  })
}

/**
 * Resolve the Stack ids and scope, and which source supplied each id
 *
 * Precedence: `overrides`, `env`, `module`, `config`. The scope is the project if known, else the organization.
 *
 * @example
 * ```ts
 * const config = resolveStackConfig({config: readStackConfigFile()})
 * config.stackId // 'ST-abc123'
 * config.sources.stackId // 'config'
 * ```
 * @internal
 * @private
 * @category Resolve
 */
export function resolveStackConfig(sources: StackIdSources = {}): StackConfig {
  const ordered: [ConfigSource, StackIds | null | undefined][] = [
    ['overrides', sources.overrides],
    ['env', sources.env === undefined ? stackIdsFromEnv() : sources.env],
    ['module', sources.module],
    ['config', sources.config],
  ]

  const config: StackConfig = {sources: {}}
  for (const [source, values] of ordered) {
    if (!values) continue
    for (const key of ID_KEYS) {
      const value = values[key]
      if (!config[key] && value) {
        config[key] = value
        config.sources[key] = source
      }
    }
  }

  if (config.projectId) {
    config.scopeType = 'project'
    config.scopeId = config.projectId
  } else if (config.organizationId) {
    config.scopeType = 'organization'
    config.scopeId = config.organizationId
  }

  return config
}

function parseConfigFile(configPath: string): Record<string, unknown> {
  try {
    return JSON.parse(readFileSync(configPath, 'utf8'))
  } catch (error) {
    throw new Error(`Unable to parse ${configPath}`, {cause: error})
  }
}

function toStackConfigFile(configPath: string, values: Record<string, unknown>): StackConfigFile {
  const {updatedAt} = values
  const file: StackConfigFile = {configPath, ...pickIds(values)}
  if (typeof updatedAt === 'number' && Number.isFinite(updatedAt)) file.updatedAt = updatedAt
  return file
}

function pickIds(values: Record<string, unknown>): StackIds {
  const ids: StackIds = {}
  for (const key of ID_KEYS) {
    const value = values[key]
    if (typeof value === 'string' && value.length > 0) ids[key] = value
  }
  return ids
}
