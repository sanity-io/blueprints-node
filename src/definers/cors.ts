import {type BlueprintCorsOriginConfig, type BlueprintCorsOriginResource, validateCorsOrigin} from '../index.js'
import {toLifecycle, toReference} from '../utils/references.js'
import {runValidation} from '../utils/validation.js'

/**
 * Defines a CORS Origin to be managed in a Blueprint.
 *
 * @example
 * ```ts
 * defineCorsOrigin({
 *   name: 'my-cors-origin',
 *   origin: 'https://mydomain.com',
 *   allowCredentials: true,
 * })
 * ```
 *
 * @example All options
 * ```ts
 * defineCorsOrigin({
 *   name: 'studio-cors',
 *   origin: 'https://my-studio.sanity.studio',
 *   allowCredentials: true,
 *   project: 'my-project-id',
 * })
 * ```
 * @param parameters The CORS Origin configuration
 * @public
 * @category Definers
 * @expandType BlueprintCorsOriginConfig
 * @returns The CORS Origin resource
 */
export function defineCorsOrigin(parameters: BlueprintCorsOriginConfig): BlueprintCorsOriginResource {
  const {project, lifecycle, ...rest} = parameters

  const corsResource: BlueprintCorsOriginResource = {
    ...rest,
    allowCredentials: parameters.allowCredentials || false,
    type: 'sanity.project.cors',
  }
  if (project !== undefined) corsResource.project = toReference(project)
  if (lifecycle) corsResource.lifecycle = toLifecycle(lifecycle)

  runValidation(corsResource, () => validateCorsOrigin(corsResource))

  return corsResource
}
