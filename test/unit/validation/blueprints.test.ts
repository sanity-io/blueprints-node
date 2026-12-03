import {describe, expect, test} from 'vitest'
import {defineCorsOrigin, defineDocumentFunction, validateBlueprint} from '../../../src/index.js'

describe('validateBlueprint', () => {
  test('should return an error if config is falsey', () => {
    const errors = validateBlueprint(undefined)
    expect(errors).toContainEqual({
      type: 'invalid_value',
      message: 'blueprint config must be provided',
    })
  })

  test('should return an error if config is not an object', () => {
    const errors = validateBlueprint(1)
    expect(errors).toContainEqual({
      type: 'invalid_type',
      message: 'blueprint config must be an object',
    })
  })

  test('should return an error if resources is not an array', () => {
    const errors = validateBlueprint({resources: 'test'})
    expect(errors).toContainEqual({
      type: 'invalid_format',
      message: '`resources` must be an array',
    })
  })

  test('should return errors from other resources validation', () => {
    const errors = validateBlueprint({
      resources: [
        defineCorsOrigin({name: '', origin: ''}),
        defineDocumentFunction({name: '', event: {resource: {type: 'dataset', id: ''}}}),
      ],
    })
    expect(errors).toContainEqual({
      type: 'missing_parameter',
      message: '`resources[0]`: CORS Origin name is required',
    })
    expect(errors).toContainEqual({
      type: 'invalid_format',
      message: '`resources[1]`: `event.resource.id` must be in the format <projectId>.<datasetName>',
    })
  })

  test('should prefix resource errors with the name of the resource', () => {
    const errors = validateBlueprint({resources: [defineCorsOrigin({name: 'localhost', origin: ''})]})
    expect(errors).toStrictEqual([{type: 'missing_parameter', message: '`localhost`: CORS Origin URL is required'}])
  })

  test('should not report errors for resources that are not in the blueprint', () => {
    defineCorsOrigin({name: 'unused', origin: ''})
    expect(validateBlueprint({resources: [defineCorsOrigin({name: 'localhost', origin: 'http://localhost:3333'})]})).toStrictEqual([])
  })

  test('should report errors for each blueprint that includes the resource', () => {
    const invalid = defineCorsOrigin({name: 'localhost', origin: ''})
    expect(validateBlueprint({resources: [invalid]})).toHaveLength(1)
    expect(validateBlueprint({resources: [invalid]})).toHaveLength(1)
  })
})
