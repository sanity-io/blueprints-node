import {validateStudio} from '../index.js'
import type {BlueprintStudioConfig, BlueprintStudioResource} from '../types/studios.js'
import {toLifecycle, toReference} from '../utils/references.js'
import {runValidation} from '../utils/validation.js'

/**
 * Defines a studio.
 *
 * Deploying Studios via Blueprints is experimental. This may be subject to breaking changes.
 *
 * @example
 * ```ts
 * defineStudio({
 *   name: 'my-studio',
 *   project: 'my-project-id',
 *   root: 'studios/my-studio',
 *   autoUpdates: {
 *     enabled: true
 *   }
 * })
 * ```
 * @param config The studio configuration
 * @public
 * @beta
 * @category Definers
 * @expandType BlueprintStudioConfig
 * @returns The studio resource
 */
export function defineStudio(config: BlueprintStudioConfig): BlueprintStudioResource {
  const autoUpdates: BlueprintStudioResource['autoUpdates'] = {enabled: config.autoUpdates?.enabled ?? true}
  if (config.autoUpdates?.version !== undefined) {
    autoUpdates.version = config.autoUpdates.version
  }

  const {project, lifecycle, ...rest} = config

  const studioResource: BlueprintStudioResource = {
    ...rest,
    slug: config.slug || config.name,
    title: config.title || config.name,
    autoUpdates,
    type: 'sanity.studio',
  }
  if (project !== undefined) studioResource.project = toReference(project)
  if (lifecycle) studioResource.lifecycle = toLifecycle(lifecycle)

  runValidation(studioResource, () => validateStudio(studioResource))

  return studioResource
}
