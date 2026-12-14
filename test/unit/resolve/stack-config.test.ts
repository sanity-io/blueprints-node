import {mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest'
import {readStackConfigFile, resolveStackConfig, stackIdsFromEnv, writeStackConfigFile} from '../../../src/resolve/index.js'

let dir: string

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'sanity-blueprints-stack-config-'))
})

afterEach(() => {
  rmSync(dir, {recursive: true, force: true})
  vi.unstubAllEnvs()
  vi.useRealTimers()
})

function writeConfig(content: string) {
  mkdirSync(join(dir, '.sanity'), {recursive: true})
  writeFileSync(join(dir, '.sanity', 'blueprint.config.json'), content)
}

describe('readStackConfigFile', () => {
  test('should return the ids, updatedAt, and the path of the file', () => {
    writeConfig(JSON.stringify({projectId: 'p1', stackId: 'ST-1', blueprintConfigVersion: 'v2025-05-08', updatedAt: 1_700_000_000_000}))

    expect(readStackConfigFile(dir)).toStrictEqual({
      configPath: join(dir, '.sanity', 'blueprint.config.json'),
      projectId: 'p1',
      stackId: 'ST-1',
      updatedAt: 1_700_000_000_000,
    })
  })

  test('should drop ids that are not non-empty strings, and an updatedAt that is not a number', () => {
    writeConfig(JSON.stringify({organizationId: '', projectId: 42, stackId: 'ST-1', updatedAt: '2026-12-14'}))

    expect(readStackConfigFile(dir)).toStrictEqual({configPath: join(dir, '.sanity', 'blueprint.config.json'), stackId: 'ST-1'})
  })

  test('should return undefined when the file does not exist', () => {
    expect(readStackConfigFile(dir)).toBeUndefined()
  })

  test('should throw when the file is not valid JSON', () => {
    writeConfig('{not json')
    expect(() => readStackConfigFile(dir)).toThrow(/Unable to parse .*blueprint\.config\.json/)
  })
})

describe('writeStackConfigFile', () => {
  const configPath = () => join(dir, '.sanity', 'blueprint.config.json')
  const readWritten = () => JSON.parse(readFileSync(configPath(), 'utf8'))

  test('should create the file with the version and a timestamp', () => {
    vi.setSystemTime(1_700_000_000_000)

    expect(writeStackConfigFile(dir, {projectId: 'p1', stackId: 'ST-1'})).toStrictEqual({
      configPath: configPath(),
      projectId: 'p1',
      stackId: 'ST-1',
      updatedAt: 1_700_000_000_000,
    })
    expect(readWritten()).toStrictEqual({
      projectId: 'p1',
      stackId: 'ST-1',
      blueprintConfigVersion: 'v2025-05-08',
      updatedAt: 1_700_000_000_000,
    })
    expect(readdirSync(join(dir, '.sanity'))).toStrictEqual(['blueprint.config.json'])
  })

  test('should keep other fields and remove null fields', () => {
    writeConfig(JSON.stringify({projectId: 'p1', stackId: 'ST-1', internalEnv: 'staging', runtimeCliVersion: '1.0.0'}))

    const written = writeStackConfigFile(dir, {organizationId: 'o1', projectId: null, stackId: 'ST-2'})

    expect(written).toStrictEqual({configPath: configPath(), organizationId: 'o1', stackId: 'ST-2', updatedAt: expect.any(Number)})
    expect(readWritten()).toMatchObject({internalEnv: 'staging', runtimeCliVersion: '1.0.0', organizationId: 'o1', stackId: 'ST-2'})
    expect(readWritten()).not.toHaveProperty('projectId')
  })

  test('should throw and keep the file when it is not valid JSON', () => {
    writeConfig('{not json')

    expect(() => writeStackConfigFile(dir, {stackId: 'ST-1'})).toThrow(/Unable to parse .*blueprint\.config\.json/)
    expect(readFileSync(configPath(), 'utf8')).toBe('{not json')
  })
})

describe('stackIdsFromEnv', () => {
  test('should read the SANITY_* variables', () => {
    expect(
      stackIdsFromEnv({SANITY_ORGANIZATION_ID: 'o1', SANITY_PROJECT_ID: 'p1', SANITY_BLUEPRINT_STACK_ID: 'ST-1', OTHER: 'x'}),
    ).toStrictEqual({organizationId: 'o1', projectId: 'p1', stackId: 'ST-1'})
  })
})

describe('resolveStackConfig', () => {
  test('should apply overrides > env > module > config', () => {
    const config = resolveStackConfig({
      overrides: {projectId: 'p-override'},
      env: {projectId: 'p-env', stackId: 'ST-env'},
      module: {stackId: 'ST-module', organizationId: 'o-module'},
      config: {organizationId: 'o-config'},
    })

    expect(config).toStrictEqual({
      organizationId: 'o-module',
      projectId: 'p-override',
      stackId: 'ST-env',
      scopeType: 'project',
      scopeId: 'p-override',
      sources: {organizationId: 'module', projectId: 'overrides', stackId: 'env'},
    })
  })

  test('should fall through empty values', () => {
    const config = resolveStackConfig({env: null, overrides: {projectId: ''}, config: {projectId: 'p-config'}})
    expect(config.projectId).toBe('p-config')
    expect(config.sources.projectId).toBe('config')
  })

  test('should scope to the organization when no project id is known', () => {
    const config = resolveStackConfig({env: null, config: {organizationId: 'o1'}})
    expect(config.scopeType).toBe('organization')
    expect(config.scopeId).toBe('o1')
  })

  test('should have no scope when no ids are known', () => {
    expect(resolveStackConfig({env: null})).toStrictEqual({sources: {}})
  })

  test('should read process.env when env is not passed', () => {
    vi.stubEnv('SANITY_BLUEPRINT_STACK_ID', 'ST-process')
    expect(resolveStackConfig({config: {stackId: 'ST-config'}}).sources.stackId).toBe('env')
  })

  test('should skip the environment when env is null', () => {
    vi.stubEnv('SANITY_BLUEPRINT_STACK_ID', 'ST-process')
    expect(resolveStackConfig({env: null, config: {stackId: 'ST-config'}}).sources.stackId).toBe('config')
  })
})
