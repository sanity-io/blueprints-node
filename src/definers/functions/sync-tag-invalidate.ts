import {
  type BlueprintSyncTagInvalidateFunctionConfig,
  type BlueprintSyncTagInvalidateFunctionResource,
  validateSyncTagInvalidateFunction,
} from '../../index.js'
import {toSyncTagInvalidateEvent} from '../../utils/function-events.js'
import {runValidation} from '../../utils/validation.js'
import {defineFunction} from './index.js'
/**
 * Defines a function that is triggered on a sync tag invalidate event.
 *
 * @remarks
 * By default, the event covers all datasets in the function project.
 * Set `event.resource` to scope the event to one dataset, either as a dataset resource or as `{type: 'dataset', id: '<projectId>.<datasetName>'}`.
 *
 * @example
 * ```ts
 * defineSyncTagInvalidateFunction({
 *   name: 'bustin-caches',
 * })
 * ```
 *
 * @example Scoped to one dataset
 * ```ts
 * defineSyncTagInvalidateFunction({
 *   name: 'bustin-caches',
 *   event: {
 *     resource: {
 *       type: 'dataset',
 *       id: 'myProj.myDataset',
 *     },
 *   },
 * })
 * ```
 *
 * @example Scoped to a dataset in the blueprint
 * ```ts
 * const dataset = defineDataset({name: 'production'})
 *
 * defineSyncTagInvalidateFunction({
 *   name: 'bustin-caches',
 *   event: {resource: dataset},
 * })
 * ```
 * @public
 * @category Definers
 * @expandType BlueprintSyncTagInvalidateFunctionConfig
 * @param functionConfig The configuration for the sync tag invalidate function
 * @returns The validated sync tag invalidate function resource
 */
export function defineSyncTagInvalidateFunction(
  functionConfig: BlueprintSyncTagInvalidateFunctionConfig,
): BlueprintSyncTagInvalidateFunctionResource {
  const {event} = functionConfig

  const functionResource: BlueprintSyncTagInvalidateFunctionResource = {
    ...defineFunction(functionConfig, {skipValidation: true}),
    type: 'sanity.function.sync-tag-invalidate',
    ...(event?.resource ? {event: toSyncTagInvalidateEvent(event)} : {}),
  }

  runValidation(functionResource, () => validateSyncTagInvalidateFunction(functionResource))

  return functionResource
}
