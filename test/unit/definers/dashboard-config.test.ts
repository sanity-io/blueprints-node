import {afterEach, describe, expect, test, vi} from 'vitest'
import * as dashboardConfig from '../../../src/definers/dashboard-config.js'
import * as index from '../../../src/index.js'
import {defineBlueprintForResource} from '../../helpers/index.js'

vi.mock(import('../../../src/index.js'), async (importOriginal) => {
  const originalModule = await importOriginal()
  return {
    ...originalModule,
    validateBlueprint: vi.fn(() => []),
  }
})

describe('defineDashboard', () => {
  afterEach(() => {
    vi.resetAllMocks()
  })

  test('should throw an error if validateDashboardConfig returns an error', () => {
    const spy = vi.spyOn(index, 'validateDashboardConfig').mockImplementation(() => [{type: 'test', message: 'this is a test'}])
    expect(() => defineBlueprintForResource(dashboardConfig.defineDashboard({src: './src/dashboard.ts'}))).toThrow(/this is a test/)

    expect(spy).toHaveBeenCalledOnce()
  })

  test('should build a valid resource from src alone', () => {
    const resource = dashboardConfig.defineDashboard({src: './src/dashboard.ts'})

    expect(resource).toStrictEqual({
      name: 'dashboard',
      type: 'sanity.dashboard.config',
      root: '.',
      src: './src/dashboard.ts',
    })
    expect(index.validateDashboardConfig(resource)).toStrictEqual([])
  })
})
