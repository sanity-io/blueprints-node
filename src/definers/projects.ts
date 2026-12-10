import {
  type BlueprintCrossStackReferenceConfig,
  type BlueprintCrossStackReferenceResource,
  type BlueprintProjectConfig,
  type BlueprintProjectResource,
  referenceResource,
  validateProject,
} from '../index.js'
import {toLifecycle} from '../utils/references.js'
import {runValidation} from '../utils/validation.js'

/**
 * Defines a project.
 *
 * @example
 * ```ts
 * defineProject({
 *   name: 'my-project',
 *   displayName: 'My Project',
 *   logo: './logo.png',
 * })
 * ```
 * @param parameters The project configuration
 * @public
 * @category Definers
 * @expandType BlueprintProjectConfig
 * @returns The project resource
 */
export function defineProject(parameters: BlueprintProjectConfig): BlueprintProjectResource {
  const {lifecycle, ...rest} = parameters

  // default project name
  const displayName = parameters.displayName || parameters.name

  const projectResource: BlueprintProjectResource = {
    ...rest,
    displayName,
    type: 'sanity.project',
  }
  if (lifecycle) projectResource.lifecycle = toLifecycle(lifecycle)

  runValidation(projectResource, () => validateProject(projectResource))

  return projectResource
}

/**
 * Creates a reference to a project in another stack.
 *
 * The reference is for options in the blueprint and is resolved when the blueprint is deployed. To read the deployed
 * ID of a project in studio or app code, use `resources.project()` from `@sanity/blueprints/discovery`.
 *
 * @example
 * ```ts
 * const project = referenceProject({
 *   name: 'editorial-project',
 *   stack: 'editorial',
 * })
 *
 * defineDataset({name: 'staging', project})
 * ```
 *
 * @param params The parameters for referencing the project
 * @public
 * @category Referencers
 * @returns The project reference
 */
export function referenceProject({
  name,
  stack,
  localName,
}: BlueprintCrossStackReferenceConfig): BlueprintCrossStackReferenceResource<'sanity.project'> {
  return referenceResource({name, stack, localName, type: 'sanity.project'})
}
