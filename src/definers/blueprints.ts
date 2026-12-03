import {type Blueprint, type BlueprintModule, type BlueprintsApiConfig, validateBlueprint} from '../index.js'
import {formatErrors} from '../utils/validation.js'

/**
 * Define a Blueprint to manage Sanity resources
 *
 * @example
 * ```ts
 * defineBlueprint({
 *   resources: [
 *     defineCorsOrigin({
 *       name: 'localhost-origin',
 *       origin: 'http://localhost:3333',
 *     }),
 *     defineDocumentFunction({
 *       name: 'update-search-index',
 *       event: {
 *         on: ['create', 'update'],
 *         filter: "_type == 'post'",
 *         projection: "{_id, title, slug}",
 *       },
 *     }),
 *   ],
 * })
 * ```
 *
 * @example Resources that reference each other
 * ```ts
 * const project = defineProject({name: 'my-project'})
 * const dataset = defineDataset({name: 'production', project})
 * const studio = defineStudio({
 *   name: 'my-studio',
 *   root: 'studio',
 *   project,
 *   lifecycle: {dependsOn: [dataset]},
 * })
 *
 * defineBlueprint({
 *   resources: [project, dataset, studio],
 * })
 * ```
 * @param blueprintConfig The blueprint configuration
 * @public
 * @category Definers
 * @returns A blueprint module
 */
export function defineBlueprint(blueprintConfig: Partial<Blueprint> & Partial<BlueprintsApiConfig>): BlueprintModule {
  const {organizationId, projectId, stackId, blueprintVersion, resources, values, outputs} = blueprintConfig

  const errors = validateBlueprint(blueprintConfig)
  if (errors.length > 0) throw new Error(formatErrors(errors))

  function blueprint(): Blueprint {
    return {
      $schema: 'https://schemas.sanity.io/blueprints/v2024-10-01/blueprint.schema.json',
      blueprintVersion: blueprintVersion ?? '2024-10-01',
      resources,
      values,
      outputs,
    }
  }

  blueprint.organizationId = organizationId
  blueprint.projectId = projectId
  blueprint.stackId = stackId

  return blueprint
}
