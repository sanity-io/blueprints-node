import {
  type BlueprintCrossStackReferenceConfig,
  type BlueprintCrossStackReferenceResource,
  type BlueprintDatasetConfig,
  type BlueprintDatasetResource,
  referenceResource,
  validateDataset,
} from '../index.js'
import {toLifecycle, toReference} from '../utils/references.js'
import {runValidation} from '../utils/validation.js'

/**
 * Defines a Dataset to be managed in a Blueprint.
 *
 * @example
 * ```ts
 * defineDataset({
 *   name: 'staging-dataset',
 *   datasetName: 'staging',
 * })
 * ```
 *
 * @example All options
 * ```ts
 * defineDataset({
 *   name: 'staging',
 *   datasetName: 'staging-v2',
 *   visibility: 'private',
 *   project: 'my-project-id',
 *   lifecycle: {deletionPolicy: 'protect'},
 * })
 * ```
 *
 * @example In a project in the blueprint
 * ```ts
 * const project = defineProject({name: 'my-project'})
 *
 * defineDataset({
 *   name: 'production',
 *   project,
 * })
 * ```
 * @param parameters The dataset configuration
 * @public
 * @category Definers
 * @expandType BlueprintDatasetConfig
 * @returns The dataset resource
 */
export function defineDataset(parameters: BlueprintDatasetConfig): BlueprintDatasetResource {
  const {project, lifecycle, ...rest} = parameters

  // default dataset name and acl mode
  const datasetName = parameters.datasetName || parameters.name
  const aclMode = parameters.aclMode || parameters.visibility || 'public'

  const datasetResource: BlueprintDatasetResource = {
    ...rest,
    datasetName,
    aclMode,
    type: 'sanity.project.dataset',
  }
  if (project !== undefined) datasetResource.project = toReference(project)
  if (lifecycle) datasetResource.lifecycle = toLifecycle(lifecycle)

  runValidation(datasetResource, () => validateDataset(datasetResource))

  return datasetResource
}

/**
 * Creates a reference to a dataset in another stack.
 *
 * The reference is for options in the blueprint and is resolved when the blueprint is deployed. To read the deployed
 * name of a dataset in studio or app code, use `resources.dataset()` from `@sanity/blueprints/discovery`.
 *
 * @example
 * ```ts
 * referenceDataset({
 *   name: 'prod-dataset',
 *   stack: 'editorial',
 * })
 * ```
 *
 * @param params The parameters for referencing the dataset
 * @public
 * @category Referencers
 * @returns The datset reference
 */
export function referenceDataset({
  name,
  stack,
  localName,
}: BlueprintCrossStackReferenceConfig): BlueprintCrossStackReferenceResource<'sanity.project.dataset'> {
  return referenceResource({name, stack, localName, type: 'sanity.project.dataset'})
}
