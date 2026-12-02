import {afterEach, describe, expect, test} from 'vitest'

import {StackHandle} from '../../../src/build/stack.js'
import type {BlueprintResource} from '../../../src/index.js'
import {getCollectedErrors, resetCollectedErrors} from '../../../src/utils/validation.js'

function setup() {
  const resources: BlueprintResource[] = []
  return {resources, stack: new StackHandle('editorial', resources)}
}

function reference(type: string, name: string, localName = name) {
  return {type, name: localName, lifecycle: {ownershipAction: {type: 'reference', stack: 'editorial', name}}}
}

afterEach(() => resetCollectedErrors())

describe('StackHandle', () => {
  test('dataset adds a dataset reference and returns a handle to it', () => {
    const {resources, stack} = setup()

    const dataset = stack.dataset('prod-dataset')

    expect(resources).toStrictEqual([reference('sanity.project.dataset', 'prod-dataset')])
    expect(dataset.kind).toBe('sanity.project.dataset')
    expect(dataset.datasetName).toBe('$.resources.prod-dataset.datasetName')
    expect(getCollectedErrors()).toStrictEqual([])
  })

  test('project adds a project reference and returns a handle to it', () => {
    const {resources, stack} = setup()

    const project = stack.project('editorial-project')

    expect(resources).toStrictEqual([reference('sanity.project', 'editorial-project')])
    expect(project.kind).toBe('sanity.project')
    expect(project.reference()).toBe('$.resources.editorial-project')
    expect(getCollectedErrors()).toStrictEqual([])
  })

  test('resource adds a reference of the given type and returns a handle to it', () => {
    const {resources, stack} = setup()

    const resource = stack.resource('my-webhook', 'sanity.project.webhook')

    expect(resources).toStrictEqual([reference('sanity.project.webhook', 'my-webhook')])
    expect(resource.kind).toBe('sanity.project.webhook')
    expect(resource.reference()).toBe('$.resources.my-webhook')
    expect(getCollectedErrors()).toStrictEqual([])
  })

  test('robotToken adds a robot token reference and returns a handle to it', () => {
    const {resources, stack} = setup()

    const robotToken = stack.robotToken('editor-token')

    expect(resources).toStrictEqual([reference('sanity.access.robot', 'editor-token')])
    expect(robotToken.kind).toBe('sanity.access.robot')
    expect(robotToken.token).toBe('$.resources.editor-token.token')
    expect(getCollectedErrors()).toStrictEqual([])
  })

  test.each<[string, string, (stack: StackHandle) => {reference(path?: string): string}]>([
    ['dataset', 'sanity.project.dataset', (s) => s.dataset('prod-dataset', 'local')],
    ['project', 'sanity.project', (s) => s.project('prod-dataset', 'local')],
    ['resource', 'sanity.project.webhook', (s) => s.resource('prod-dataset', 'sanity.project.webhook', 'local')],
    ['robotToken', 'sanity.access.robot', (s) => s.robotToken('prod-dataset', 'local')],
  ])('%s with a local name names the reference and the handle after the local name', (_, type, add) => {
    const {resources, stack} = setup()

    const handle = add(stack)

    expect(resources).toStrictEqual([reference(type, 'prod-dataset', 'local')])
    expect(handle.reference()).toBe('$.resources.local')
  })

  test('the returned project handle adds resources to the same list, scoped to the referenced project', () => {
    const {resources, stack} = setup()

    const project = stack.project('editorial-project', 'shared-project')
    project.dataset({name: 'staging'})

    expect(resources).toHaveLength(2)
    expect(resources[1]).toMatchObject({type: 'sanity.project.dataset', name: 'staging', project: '$.resources.shared-project'})
    expect(getCollectedErrors()).toStrictEqual([])
  })
})
