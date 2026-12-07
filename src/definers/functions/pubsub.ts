import type {BlueprintPubSubFunctionConfig, BlueprintPubSubFunctionResource} from '../../index.js'
import {defineFunction} from './function.js'

/**
 * Defines a function that provides pubsub behaviour.
 *
 * @example
 * ```ts
 * definePubSubFunction({
 *   name: 'send-email',
 * })
 * ```
 * @public
 * @category Definers
 * @expandType BlueprintPubSubFunctionConfig
 * @param functionConfig The configuration for the pubsub function
 * @returns The validated pubsub function resource
 */
export function definePubSubFunction(functionConfig: BlueprintPubSubFunctionConfig): BlueprintPubSubFunctionResource {
  return defineFunction(functionConfig)
}
