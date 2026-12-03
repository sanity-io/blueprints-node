import {type BlueprintCorsOriginConfig, type BlueprintCorsOriginResource, validateCorsOrigin} from '../index.js'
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
  const corsResource: BlueprintCorsOriginResource = {
    ...parameters,
    allowCredentials: parameters.allowCredentials || false,
    type: 'sanity.project.cors',
  }

  runValidation(corsResource, () => validateCorsOrigin(corsResource))

  return corsResource
}
