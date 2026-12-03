import {describe, expect, test} from 'vitest'
import {defineBlueprint, defineDataset, defineDocumentFunction, defineRobotToken, reference, referenceDataset} from '../../../src/index.js'

const robot = defineRobotToken({name: 'reader', memberships: [{project: 'abc123', roleNames: ['viewer']}]})

describe('reference', () => {
  test('creates a reference to a resource, or to one of its attributes', () => {
    expect(reference(robot)).toBe('$.resources.reader')
    expect(reference(robot, 'token')).toBe('$.resources.reader.token')
  })

  test('uses the local name of a resource in another stack', () => {
    const dataset = referenceDataset({name: 'production', stack: 'shared', localName: 'shared-production'})
    expect(reference(dataset, 'resourceId')).toBe('$.resources.shared-production.resourceId')
  })

  test('throws for something that is not a resource', () => {
    // @ts-expect-error -- a string is not a resource, which is what we are asserting on
    expect(() => reference('$.resources.reader')).toThrow('`reference()` needs a resource')
  })

  test('is checked like any other reference when the blueprint loads', () => {
    const sync = defineDocumentFunction({name: 'sync', env: {READ_TOKEN: reference(robot, 'token')}})
    expect(() => defineBlueprint({resources: [robot, sync]})).not.toThrow()
    expect(() => defineBlueprint({resources: [sync, defineDataset({name: 'production'})]})).toThrow(
      '`sync`: `$.resources.reader.token` refers to `reader`, which is not in the blueprint',
    )
  })
})
