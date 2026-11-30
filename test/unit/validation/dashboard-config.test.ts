import {describe, expect, test} from 'vitest'
import {type BlueprintDashboardConfigResource, validateDashboardConfig} from '../../../src/index.js'

const validConfig: BlueprintDashboardConfigResource = {
  type: 'sanity.dashboard.config',
  name: 'dashboard',
  root: '.',
  src: './src/dashboard.ts',
}

describe('validateDashboardConfig', () => {
  test('should return an error if config is falsey', () => {
    expect(validateDashboardConfig(undefined)).toContainEqual({type: 'invalid_value', message: 'Dashboard config must be provided'})
  })

  test('should return an error if config is not an object', () => {
    expect(validateDashboardConfig(1)).toContainEqual({type: 'invalid_type', message: 'Dashboard config must be an object'})
  })

  test('should accept a valid config', () => {
    expect(validateDashboardConfig(validConfig)).toStrictEqual([])
  })

  test('should return an error if type is not sanity.dashboard.config', () => {
    expect(validateDashboardConfig({...validConfig, type: 'sanity.installation.config'})).toContainEqual({
      type: 'invalid_value',
      message: 'Dashboard config type must be `sanity.dashboard.config`',
    })
  })

  test('should return an error if root escapes the blueprint directory', () => {
    expect(validateDashboardConfig({...validConfig, root: '../dashboard'})).toContainEqual({
      type: 'invalid_value',
      message: 'Dashboard config root must be a relative path within the blueprint directory',
    })
  })

  test('should return an error if src is not provided', () => {
    const {src: _src, ...noSrc} = validConfig
    expect(validateDashboardConfig(noSrc)).toContainEqual({type: 'missing_parameter', message: 'Dashboard config src is required'})
  })

  test('should return an error if src is not a string', () => {
    expect(validateDashboardConfig({...validConfig, src: 1})).toContainEqual({
      type: 'invalid_type',
      message: 'Dashboard config src must be a string',
    })
  })

  test('should return an error if src escapes the blueprint directory', () => {
    expect(validateDashboardConfig({...validConfig, src: '../dashboard.ts'})).toContainEqual({
      type: 'invalid_value',
      message: 'Dashboard config src must be a relative path within the blueprint directory',
    })
  })

  test('should accept a src that is a reference', () => {
    expect(validateDashboardConfig({...validConfig, src: '$.values.dashboardSrc'})).toStrictEqual([])
  })
})
