import {describe, expect, test} from 'vitest'
import {
  type BlueprintFunctionResourceEventResourceDataset,
  defineContextKnowledgeBase,
  defineContextMcpEndpoint,
  defineCorsOrigin,
  defineDataset,
  defineDocumentFunction,
  defineDocumentWebhook,
  defineDurableFunction,
  defineFunction,
  definePermission,
  defineProject,
  defineRobotToken,
  defineRole,
  defineScheduledFunction,
  defineStudio,
  defineSyncTagInvalidateFunction,
  referenceDataset,
  referenceProject,
  referenceRobotToken,
} from '../../../src/index.js'

const project = defineProject({name: 'my-project'})
const dataset = defineDataset({name: 'production', project})

describe('resources as references', () => {
  test('turns a project into a reference', () => {
    expect(dataset.project).toBe('$.resources.my-project')
    expect(defineCorsOrigin({name: 'localhost', origin: 'http://localhost:3333', project}).project).toBe('$.resources.my-project')
    expect(defineStudio({name: 'studio', root: 'studio', project}).project).toBe('$.resources.my-project')
    expect(
      defineDocumentWebhook({
        name: 'webhook',
        project,
        dataset: 'production',
        apiVersion: 'v2026-01-01',
        on: ['create'],
        url: 'https://example.com',
      }).project,
    ).toBe('$.resources.my-project')
    expect(
      definePermission({name: 'articles', permissionType: 'sanity.document.filter', config: {filter: '_type == "article"'}, project})
        .project,
    ).toBe('$.resources.my-project')
    expect(defineDocumentFunction({name: 'fn', project}).project).toBe('$.resources.my-project')
  })

  test('keeps strings as they are', () => {
    expect(defineDataset({name: 'staging', project: 'abc123'}).project).toBe('abc123')
    expect(defineDataset({name: 'staging', project: '$.values.projectId'}).project).toBe('$.values.projectId')
  })

  test('omits options that were not given', () => {
    const resource = defineDataset({name: 'staging'})
    expect(resource).not.toHaveProperty('project')
    expect(resource).not.toHaveProperty('lifecycle')
  })

  test('turns a project in another stack into a reference', () => {
    const shared = referenceProject({name: 'shared-project', stack: 'shared', localName: 'shared'})
    expect(defineDataset({name: 'staging', project: shared}).project).toBe('$.resources.shared')
  })

  test('turns resources in dependsOn into references', () => {
    expect(defineStudio({name: 'studio', root: 'studio', lifecycle: {dependsOn: dataset}}).lifecycle).toStrictEqual({
      dependsOn: '$.resources.production',
    })
    expect(
      defineStudio({name: 'studio', root: 'studio', lifecycle: {deletionPolicy: 'allow', dependsOn: [dataset, '$.resources.other']}})
        .lifecycle,
    ).toStrictEqual({deletionPolicy: 'allow', dependsOn: ['$.resources.production', '$.resources.other']})
    expect(defineProject({name: 'other', lifecycle: {dependsOn: [project]}}).lifecycle).toStrictEqual({
      dependsOn: ['$.resources.my-project'],
    })
  })

  test('turns a robot token into a function token reference', () => {
    const robot = defineRobotToken({name: 'fn-robot', memberships: [{roleNames: ['editor']}]})
    expect(defineDocumentFunction({name: 'fn', robotToken: robot}).robotToken).toBe('$.resources.fn-robot')
    expect(defineScheduledFunction({name: 'cron', robotToken: robot, event: {expression: '0 9 * * *'}}).robotToken).toBe(
      '$.resources.fn-robot',
    )

    const shared = referenceRobotToken({name: 'deploy-robot', stack: 'shared'})
    expect(defineDocumentFunction({name: 'fn', robotToken: shared}).robotToken).toBe('$.resources.deploy-robot')
  })

  test('turns roles into robot token role names', () => {
    const role = defineRole({name: 'ci-role', title: 'CI', appliesToRobots: true, appliesToUsers: false, permissions: []})
    const robot = defineRobotToken({name: 'ci-robot', memberships: [{roleNames: [role, 'viewer']}]})
    expect(robot.memberships).toStrictEqual([{roleNames: ['$.resources.ci-role', 'viewer']}])
  })

  test('turns permissions into role permission names', () => {
    const permission = definePermission({
      name: 'articles',
      permissionType: 'sanity.document.filter',
      config: {filter: '_type == "article"'},
    })
    const role = defineRole({
      name: 'article-editor',
      title: 'Article editor',
      appliesToRobots: false,
      appliesToUsers: true,
      permissions: [
        {name: permission, action: 'read'},
        {name: 'sanity-project-cors', action: 'read'},
      ],
    })
    expect(role.permissions).toStrictEqual([
      {name: '$.resources.articles', action: 'read'},
      {name: 'sanity-project-cors', action: 'read'},
    ])
  })

  test('still turns knowledge bases into MCP endpoint sources', () => {
    const kb = defineContextKnowledgeBase({name: 'docs', title: 'Docs', description: 'Product docs'})
    expect(defineContextMcpEndpoint({name: 'support', title: 'Support', sources: [kb]}).sources).toStrictEqual([
      {type: 'knowledge-base', id: '$.resources.docs'},
    ])
  })

  test('turns a dataset into a webhook dataset reference', () => {
    const webhook = defineDocumentWebhook({name: 'webhook', dataset, apiVersion: 'v2026-01-01', on: ['create'], url: 'https://example.com'})
    expect(webhook.dataset).toBe('$.resources.production')
  })

  test('turns a dataset into the dataset a function event listens to', () => {
    const resource = {type: 'dataset', id: '$.resources.production.resourceId'}
    expect(defineDocumentFunction({name: 'fn', event: {resource: dataset}}).event).toStrictEqual({on: ['publish'], resource})
    expect(defineSyncTagInvalidateFunction({name: 'fn', event: {resource: dataset}}).event).toStrictEqual({resource})
    expect(defineFunction({name: 'fn', event: {type: 'document', resource: dataset}, queue: true}).event).toStrictEqual({
      type: 'document',
      on: ['publish'],
      resource,
    })
    expect(defineDurableFunction({name: 'fn', event: {type: 'sync-tag-invalidate', resource: dataset}}).event).toStrictEqual({
      type: 'sync-tag-invalidate',
      resource,
    })

    const shared = referenceDataset({name: 'prod-dataset', stack: 'editorial'})
    expect(defineDocumentFunction({name: 'fn', event: {resource: shared}}).event?.resource).toStrictEqual({
      type: 'dataset',
      id: '$.resources.prod-dataset.resourceId',
    })
  })

  test('keeps function event resources as they are', () => {
    const resource: BlueprintFunctionResourceEventResourceDataset = {type: 'dataset', id: 'abc123.production'}
    expect(defineDocumentFunction({name: 'fn', event: {resource}}).event?.resource).toStrictEqual(resource)
    expect(defineSyncTagInvalidateFunction({name: 'fn', event: {resource}}).event?.resource).toStrictEqual(resource)
  })

  test('rejects resources of the wrong type', () => {
    const role = defineRole({name: 'ci-role', title: 'CI', appliesToRobots: true, appliesToUsers: false, permissions: []})

    // @ts-expect-error -- a dataset is not a project
    defineStudio({name: 'studio', root: 'studio', project: dataset})
    // @ts-expect-error -- a role is not a robot token
    defineDocumentFunction({name: 'fn', robotToken: role})
    // @ts-expect-error -- a project is not a role
    defineRobotToken({name: 'robot', memberships: [{roleNames: [project]}]})
    // @ts-expect-error -- a project is not a dataset
    defineSyncTagInvalidateFunction({name: 'fn', event: {resource: project}})
  })
})
