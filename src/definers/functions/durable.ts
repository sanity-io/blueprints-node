import {type BlueprintDurableConfig, type BlueprintDurableFunctionResource, validateDurableFunction} from '../../index.js'
import {parseDuration} from '../../utils/parse-duration.js'
import {runValidation} from '../../utils/validation.js'
import {defineBaseFunction} from './base.js'
import {toDurableFunctionEvent} from './events.js'

/**
 * Defines a durable function resource.
 *
 * @example Document event
 * ```ts
 * defineDurableFunction({
 *   name: 'daily-cleanup',
 *   event: {type: 'document', on: ['create'], filter: "_type == 'post'"},
 * })
 * ```
 * @example Schedule event
 * ```ts
 * defineDurableFunction({
 *   name: 'daily-cleanup',
 *   event: {type: 'schedule', expression: 'every day at 9am'},
 * })
 * ```
 *
 * @param functionConfig The configuration for the function
 * @public
 * @category Definers
 * @expandType BlueprintDurableConfig
 * @returns The validated durable function resource
 */
export function defineDurableFunction(functionConfig: BlueprintDurableConfig): BlueprintDurableFunctionResource {
  const {name, event, src, durableTimeout} = functionConfig
  const functionResource: BlueprintDurableFunctionResource = {
    ...defineBaseFunction({...functionConfig, src: src ?? `functions/${name}`}, {skipValidation: true}),
    type: 'sanity.function.durable',
    ...(event !== undefined && {event: toDurableFunctionEvent(event)}),
    ...(durableTimeout !== undefined && {durableTimeout: parseDuration(durableTimeout, 's')}),
    // TODO: eventually support queue fields once backend supports it
    // ...(concurrency !== undefined && {concurrency}),
    // ...(debounce !== undefined && {debounce: createDebounceObject(debounce)}),
  }

  runValidation(functionResource, () => validateDurableFunction(functionResource))
  return functionResource
}
