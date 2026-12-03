import {describe, expect, test} from 'vitest'
import {defineBlueprint, defineCorsOrigin, defineDataset, defineProject} from '../../../src/index.js'

describe('defineBlueprint with a function', () => {
  test('calls the function when the module is called', () => {
    let calls = 0
    const blueprint = defineBlueprint(() => {
      calls++
      const project = defineProject({name: 'my-project'})
      return {resources: [project, defineDataset({name: 'production', project})], projectId: 'abc123'}
    })

    expect(calls).toBe(0)
    expect(blueprint().resources?.map((resource) => resource.name)).toStrictEqual(['my-project', 'production'])
    expect(calls).toBe(1)
    expect(blueprint.projectId).toBe('abc123')
  })

  test('throws validation errors when the module is called', () => {
    const blueprint = defineBlueprint(() => ({resources: [defineCorsOrigin({name: 'localhost', origin: ''})]}))
    expect(() => blueprint()).toThrow('`localhost`: CORS Origin URL is required')
  })

  test('loads a blueprint from a function', async () => {
    const blueprint = defineBlueprint(() => ({resources: [defineDataset({name: 'production'})]}))
    expect((await blueprint.load?.())?.resources).toHaveLength(1)
  })

  test('waits for an async function in load', async () => {
    const blueprint = defineBlueprint(async () => {
      const datasetName = await Promise.resolve('production')
      return {resources: [defineDataset({name: datasetName})], stackId: 'ST-abc123'}
    })

    const loaded = await blueprint.load?.()
    expect(loaded?.resources?.map((resource) => resource.name)).toStrictEqual(['production'])
    expect(blueprint.stackId).toBe('ST-abc123')
  })

  test('rejects with validation errors from an async function', async () => {
    const blueprint = defineBlueprint(async () => ({resources: [defineCorsOrigin({name: 'localhost', origin: ''})]}))
    await expect(blueprint.load?.()).rejects.toThrow('`localhost`: CORS Origin URL is required')
  })

  test('throws when an async blueprint is called without load', () => {
    const blueprint = defineBlueprint(async () => ({resources: []}))
    expect(() => blueprint()).toThrow('The blueprint is defined with an async function')
  })

  test('has no load function for a blueprint object', () => {
    expect(defineBlueprint({resources: []}).load).toBeUndefined()
  })
})
