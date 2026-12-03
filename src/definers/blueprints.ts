import {type Blueprint, type BlueprintModule, type BlueprintsApiConfig, validateBlueprint} from '../index.js'
import {formatErrors} from '../utils/validation.js'

/**
 * Define a Blueprint to manage Sanity resources
 *
 * Takes the blueprint, or a function that returns it. The function runs when the blueprint is loaded, and it can be async,
 * for example to look something up before deciding on the resources. An async function needs a version of the Sanity CLI
 * that waits for it. Older versions report an error instead of deploying.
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
 *
 * @example With a function
 * ```ts
 * defineBlueprint(async () => {
 *   const project = defineProject({name: 'my-project'})
 *   const dataset = defineDataset({name: 'production', project})
 *
 *   return {resources: [project, dataset]}
 * })
 * ```
 * @param blueprintConfig The blueprint configuration, or a function that returns it
 * @public
 * @category Definers
 * @returns A blueprint module
 */
export function defineBlueprint(
  blueprintConfig:
    | (Partial<Blueprint> & Partial<BlueprintsApiConfig>)
    | (() => (Partial<Blueprint> & Partial<BlueprintsApiConfig>) | Promise<Partial<Blueprint> & Partial<BlueprintsApiConfig>>),
): BlueprintModule {
  if (typeof blueprintConfig === 'function') return defineBlueprintFromFunction(blueprintConfig)

  assertValidBlueprint(blueprintConfig)

  const blueprintModule: BlueprintModule = () => toBlueprint(blueprintConfig)
  setStackIds(blueprintModule, blueprintConfig)

  return blueprintModule
}

function defineBlueprintFromFunction(
  callback: () => (Partial<Blueprint> & Partial<BlueprintsApiConfig>) | Promise<Partial<Blueprint> & Partial<BlueprintsApiConfig>>,
): BlueprintModule {
  const blueprintModule: BlueprintModule = () => {
    const blueprintConfig = callback()
    if (isPromiseLike(blueprintConfig)) {
      // nothing waits for the promise, so keep a rejection from being reported as unhandled
      Promise.resolve(blueprintConfig).catch(() => {})
      throw new Error(
        'The blueprint is defined with an async function, which this version of the Sanity CLI does not support. Update the CLI, or make the function synchronous.',
      )
    }

    assertValidBlueprint(blueprintConfig)
    setStackIds(blueprintModule, blueprintConfig)
    return toBlueprint(blueprintConfig)
  }

  blueprintModule.load = async () => {
    const blueprintConfig = await callback()
    assertValidBlueprint(blueprintConfig)
    setStackIds(blueprintModule, blueprintConfig)
    return toBlueprint(blueprintConfig)
  }

  return blueprintModule
}

/** Throws the errors of the blueprint and its resources as one Error */
function assertValidBlueprint(blueprintConfig: Partial<Blueprint> & Partial<BlueprintsApiConfig>) {
  const errors = validateBlueprint(blueprintConfig)
  if (errors.length > 0) throw new Error(formatErrors(errors))
}

function toBlueprint({blueprintVersion, resources, values, outputs}: Partial<Blueprint>): Blueprint {
  return {
    $schema: 'https://schemas.sanity.io/blueprints/v2024-10-01/blueprint.schema.json',
    blueprintVersion: blueprintVersion ?? '2024-10-01',
    resources,
    values,
    outputs,
  }
}

/** Loaders read the IDs of the stack from the module after they call it */
function setStackIds(blueprintModule: BlueprintModule, {organizationId, projectId, stackId}: Partial<BlueprintsApiConfig>) {
  blueprintModule.organizationId = organizationId
  blueprintModule.projectId = projectId
  blueprintModule.stackId = stackId
}

function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return typeof value === 'object' && value !== null && 'then' in value && typeof value.then === 'function'
}
