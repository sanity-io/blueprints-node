import {describe, expect, test} from 'vitest'
import {defineDashboard} from '../../../src/index.js'
import {defineBlueprintForResource} from '../../helpers/index.js'

describe('defineDashboard', () => {
  test('should throw an error if src escapes the blueprint directory', () => {
    expect(() => defineBlueprintForResource(defineDashboard({src: '../dashboard.ts'}))).toThrow(
      /Dashboard config src must be a relative path within the blueprint directory/,
    )
  })

  test('should build a valid resource from src alone', () => {
    expect(defineDashboard({src: './src/dashboard.ts'})).toStrictEqual({
      name: 'dashboard',
      type: 'sanity.dashboard.config',
      root: '.',
      src: './src/dashboard.ts',
    })
  })
})
