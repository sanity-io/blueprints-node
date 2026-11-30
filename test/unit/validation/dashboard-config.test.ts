import {describe, expect, test} from 'vitest'
import {type BlueprintDashboardConfigResource, validateDashboardConfig} from '../../../src/index.js'

const validConfig: BlueprintDashboardConfigResource = {
  type: 'sanity.dashboard.config',
  name: 'dashboard',
  root: '.',
  src: './src/dashboard.ts',
}

describe('validateDashboardConfig', () => {
  test('should accept a src that is a reference', () => {
    expect(validateDashboardConfig({...validConfig, src: '$.values.dashboardSrc'})).toStrictEqual([])
  })

  test('should return an error if src is not provided', () => {
    const {src: _src, ...noSrc} = validConfig
    expect(validateDashboardConfig(noSrc)).toContainEqual({type: 'missing_parameter', message: 'Dashboard config src is required'})
  })

  test('should return an error if src escapes the blueprint directory', () => {
    expect(validateDashboardConfig({...validConfig, src: '../dashboard.ts'})).toContainEqual({
      type: 'invalid_value',
      message: 'Dashboard config src must be a relative path within the blueprint directory',
    })
  })
})
