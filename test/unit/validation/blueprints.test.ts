import {describe, expect, test} from 'vitest'
import {
  defineCorsOrigin,
  defineDataset,
  defineDocumentFunction,
  defineProject,
  defineRobotToken,
  defineStudio,
  referenceProject,
  validateBlueprint,
} from '../../../src/index.js'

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

  test('should return an error for resources that share a name', () => {
    const errors = validateBlueprint({
      resources: [
        defineDataset({name: 'production'}),
        defineCorsOrigin({name: 'production', origin: 'http://localhost:3333'}),
        defineCorsOrigin({name: 'production', origin: 'http://localhost:3334'}),
      ],
    })
    expect(errors).toStrictEqual([{type: 'invalid_value', message: 'More than one resource is named `production`'}])
  })

  test('should return an error for references to resources that are not in the blueprint', () => {
    const dataset = defineDataset({name: 'production'})
    const studio = defineStudio({
      name: 'studio',
      root: 'studio',
      lifecycle: {dependsOn: ['$.resources.production', '$.resources.other.id']},
    })
    expect(validateBlueprint({resources: [studio]})).toStrictEqual([
      {type: 'missing_resource', message: '`studio`: `$.resources.production` refers to `production`, which is not in the blueprint'},
      {type: 'missing_resource', message: '`studio`: `$.resources.other.id` refers to `other`, which is not in the blueprint'},
    ])
    expect(validateBlueprint({resources: [dataset, studio, defineCorsOrigin({name: 'other', origin: 'http://localhost'})]})).toStrictEqual(
      [],
    )
  })

  test('should accept references to resources in other stacks', () => {
    const project = referenceProject({name: 'shared-project', stack: 'shared'})
    expect(
      validateBlueprint({resources: [project, defineDataset({name: 'production', project: '$.resources.shared-project'})]}),
    ).toStrictEqual([])
  })

  test('should return an error for project references that point at something else', () => {
    const dataset = defineDataset({name: 'production'})
    const robot = defineRobotToken({
      name: 'robot',
      resourceType: 'project',
      resourceId: '$.resources.production',
      memberships: [{resourceType: 'project', resourceId: '$.resources.production', roleNames: ['editor']}],
    })
    const errors = validateBlueprint({
      resources: [dataset, defineStudio({name: 'studio', root: 'studio', project: '$.resources.production'}), robot],
    })
    const message = 'refers to `production`, which is a `sanity.project.dataset`, not a project'
    expect(errors).toStrictEqual([
      {type: 'invalid_reference', message: `\`studio\`: \`$.resources.production\` ${message}`},
      {type: 'invalid_reference', message: `\`robot\`: \`$.resources.production\` ${message}`},
      {type: 'invalid_reference', message: `\`robot\`: \`$.resources.production\` ${message}`},
    ])
  })

  test('should accept attribute references in project options', () => {
    const project = defineProject({name: 'my-project'})
    const dataset = defineDataset({name: 'production', project: '$.resources.my-project'})
    expect(
      validateBlueprint({
        resources: [project, dataset, defineStudio({name: 'studio', root: 'studio', project: '$.resources.production.projectId'})],
      }),
    ).toStrictEqual([])
  })
})
