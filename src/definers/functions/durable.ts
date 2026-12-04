import {type BlueprintDurableConfig, type BlueprintDurableFunctionResource, validateDurableFunction} from '../../index.js'
import {toContentLakeEvent} from '../../utils/function-events.js'
import {parseDuration} from '../../utils/parse-duration.js'
import {runValidation} from '../../utils/validation.js'
import {defineBaseFunction} from './base.js'

/**
 * Defines a durable function resource.
 *
 * Deploying Durable Functions via Blueprints is experimental.
 *
 * @example
 * ```ts
 * defineDurableFunction({
 *   name: 'daily-cleanup',
 *   event: {type: 'document', on: ['create'], filter: "_type == 'post'"},
 * })
 * ```
 *
 * @param functionConfig The configuration for the function
 * @public
 * @beta
 * @category Definers
 * @expandType BlueprintDurableConfig
 * @returns The validated durable function resource
 */
export function defineDurableFunction(functionConfig: BlueprintDurableConfig): BlueprintDurableFunctionResource {
  const {name, event, src, durableTimeout} = functionConfig
  const functionResource: BlueprintDurableFunctionResource = {
    ...defineBaseFunction({...functionConfig, src: src ?? `functions/${name}`}, {skipValidation: true}),
    type: 'sanity.function.durable',
    ...(event !== undefined && {event: toContentLakeEvent(event)}),
    ...(durableTimeout !== undefined && {durableTimeout: parseDuration(durableTimeout, 's')}),
    // TODO: eventually support queue fields once backend supports it
    // ...(concurrency !== undefined && {concurrency}),
    // ...(debounce !== undefined && {debounce: createDebounceObject(debounce)}),
  }

  runValidation(functionResource, () => validateDurableFunction(functionResource))
  return functionResource
}
