import type {BlueprintMediaLibraryAssetFunctionConfig, BlueprintMediaLibraryAssetFunctionResource} from '../../index.js'
import {defineFunction} from './function.js'

/**
 * Defines a function that is triggered by media library events.
 *
 * @example
 * ```ts
 * defineMediaLibraryAssetFunction({
 *   name: 'my-media-library-function',
 *   event: {
 *     on: ['create'],
 *     resource: {
 *       type: 'media-library',
 *       id: 'my-media-library-id',
 *     },
 *   },
 * })
 * ```
 *
 * @example With robot token reference
 * ```ts
 * const robot = defineRobotToken({
 *   name: 'media-robot',
 *   memberships: [{
 *     project: 'my-project-id',
 *     roleNames: ['editor'],
 *   }],
 * })
 *
 * defineMediaLibraryAssetFunction({
 *   name: 'process-uploads',
 *   src: 'functions/process-uploads-v2',
 *   robotToken: robot,
 *   event: {
 *     on: ['create', 'update'],
 *     resource: {
 *       type: 'media-library',
 *       id: 'my-media-library-id',
 *     },
 *     filter: "type == 'image'",
 *     projection: "{_id}",
 *   },
 *   env: {
 *     CDN_BUCKET: 'my-cdn-bucket',
 *   },
 * })
 * ```
 * @param functionConfig The configuration for the media library asset function
 * @public
 * @category Definers
 * @expandType BlueprintMediaLibraryAssetFunctionConfig
 * @returns The validated media library asset function resource
 */
export function defineMediaLibraryAssetFunction(
  functionConfig: BlueprintMediaLibraryAssetFunctionConfig,
): BlueprintMediaLibraryAssetFunctionResource {
  return defineFunction({...functionConfig, event: {...functionConfig.event, type: 'media-library'}})
}
