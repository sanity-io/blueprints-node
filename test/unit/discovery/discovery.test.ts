import {afterEach, describe, expect, test, vi} from 'vitest'
import {resources} from '../../../src/discovery/index.js'
import {type BlueprintResource, defineCorsOrigin, defineDataset, defineProject, defineRole, defineStudio} from '../../../src/index.js'

const DISCOVERY_GLOBAL = '__SANITY_RESOURCE_BINDINGS__'

// Discovery data as the deploy fills it in, with the resource type taken from the definer so the lookups can't drift
function discovered(resource: BlueprintResource, id: string) {
  return {id, name: resource.name, type: resource.type}
}

function stubDiscovery(data: unknown) {
  vi.stubGlobal(DISCOVERY_GLOBAL, data)
}

describe('resources', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  test('looks up each resource type that the definers create', () => {
    stubDiscovery([
      discovered(defineProject({name: 'my-project'}), 'abc123'),
      discovered(defineDataset({name: 'production', project: 'abc123'}), 'abc123:production'),
      discovered(defineCorsOrigin({name: 'localhost', origin: 'http://localhost:3333', project: 'abc123'}), 'abc123:42'),
      discovered(
        defineRole({name: 'editor', title: 'Editor', appliesToRobots: false, appliesToUsers: true, permissions: []}),
        'custom-editor',
      ),
      discovered(defineStudio({name: 'my-studio', root: 'studio', project: 'abc123'}), 'app-id-1'),
    ])

    expect(resources.project('my-project')).toBe('abc123')
    expect(resources.dataset('production')).toBe('production')
    expect(resources.cors('localhost')).toBe('42')
    expect(resources.role('editor')).toBe('custom-editor')
    expect(resources.studio('my-studio')).toBe('app-id-1')
  })

  test('reads the discovery data when called, not when imported', () => {
    expect(() => resources.project('my-project')).toThrow(/no resource discovery data/)

    stubDiscovery([discovered(defineProject({name: 'my-project'}), 'abc123')])
    expect(resources.project('my-project')).toBe('abc123')
  })

  test('works when the lookups are destructured', () => {
    stubDiscovery([discovered(defineProject({name: 'my-project'}), 'abc123')])
    const {project} = resources
    expect(project('my-project')).toBe('abc123')
  })

  test('matches on both the name and the type', () => {
    stubDiscovery([
      discovered(defineProject({name: 'shared'}), 'abc123'),
      discovered(defineDataset({name: 'shared', project: 'abc123'}), 'abc123:shared-dataset'),
    ])

    expect(resources.project('shared')).toBe('abc123')
    expect(resources.dataset('shared')).toBe('shared-dataset')
  })

  test('keeps IDs without a project prefix as they are', () => {
    stubDiscovery([{id: 'production', name: 'production', type: 'sanity.project.dataset'}])
    expect(resources.dataset('production')).toBe('production')
  })

  test('skips malformed entries in the discovery data', () => {
    stubDiscovery([null, 'nope', {name: 'my-project', type: 'sanity.project'}, {id: 'abc123', name: 'my-project', type: 'sanity.project'}])
    expect(resources.project('my-project')).toBe('abc123')
  })

  test('explains where discovery works when there is no discovery data, such as in a blueprint', () => {
    expect(() => resources.dataset('production')).toThrow(
      /Can't look up dataset "production".*works in studios and apps that are deployed with a blueprint.*use `reference\(\)`/,
    )
  })

  test('explains that undeployed builds have no resources', () => {
    stubDiscovery([])
    expect(() => resources.dataset('production')).toThrow(/no resources have been discovered.*`sanity preview`/)
  })

  test('lists the known names of the type when the name is missing', () => {
    stubDiscovery([
      discovered(defineDataset({name: 'production', project: 'abc123'}), 'abc123:production'),
      discovered(defineDataset({name: 'staging', project: 'abc123'}), 'abc123:staging'),
      discovered(defineProject({name: 'my-project'}), 'abc123'),
    ])
    expect(() => resources.dataset('prod')).toThrow(`Can't find dataset "prod" in the blueprint. Known datasets: "production", "staging"`)
  })

  test('says when the blueprint has no resources of the type', () => {
    stubDiscovery([discovered(defineProject({name: 'my-project'}), 'abc123')])
    expect(() => resources.studio('my-studio')).toThrow(/the blueprint has no resources of type `sanity.studio`/)
  })

  test('rejects names that are not strings', () => {
    stubDiscovery([discovered(defineProject({name: 'my-project'}), 'abc123')])
    const project: unknown = defineProject({name: 'my-project'})
    // @ts-expect-error a resource instead of its name, as plain JavaScript could pass
    expect(() => resources.project(project)).toThrow(TypeError)
  })
})
