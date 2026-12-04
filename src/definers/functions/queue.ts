import {type BlueprintQueueFunctionConfig, type BlueprintQueueFunctionResource, validateQueueFunction} from '../../index.js'
import {createDebounceObject} from '../../utils/debounce.js'
import {toContentLakeEvent} from '../../utils/function-events.js'
import {createThrottleObject} from '../../utils/throttle.js'
import {runValidation} from '../../utils/validation.js'
import {defineBaseFunction} from './base.js'
/**
 * Defines a function that provide queueing behaviour.
 *
 * Deploying Queue Functions via Blueprints is experimental. This feature is not available publicly yet.
 *
 * @remarks
 * Fields left out use the functions service defaults: `concurrency: {limit: 2, fifo: false}` and `maxAttempts: 3`.
 * Changing `concurrency.fifo` on a deployed function replaces its queue, and messages still waiting in the old queue are lost.
 *
 * @example
 * ```ts
 * defineQueueFunction({
 *   name: 'send-email',
 * })
 * ```
 *
 * @example Processing messages one at a time, in order
 * ```ts
 * defineQueueFunction({
 *   name: 'sync-inventory',
 *   concurrency: {limit: 1, fifo: true},
 * })
 * ```
 *
 * @example Keeping each document's messages in order, with up to 5 documents at once
 * ```ts
 * defineQueueFunction({
 *   name: 'bustin-caches',
 *   concurrency: {limit: 5, fifo: true, key: 'event.data.documentId'},
 *   maxAttempts: 5,
 * })
 * ```
 *
 * @example Starting at most 100 messages per minute, paced per tenant, with bursts of up to 10
 * ```ts
 * defineQueueFunction({
 *   name: 'call-rate-limited-api',
 *   throttle: {limit: 100, period: '1 minute', burst: 10, key: 'event.data.tenantId'},
 * })
 * ```
 * @public
 * @alpha
 * @hidden
 * @category Definers
 * @expandType BlueprintQueueFunctionConfig
 * @param functionConfig The configuration for the queue function
 * @returns The validated queue function resource
 */
export function defineQueueFunction(functionConfig: BlueprintQueueFunctionConfig): BlueprintQueueFunctionResource {
  const {concurrency, debounce, event, maxAttempts, throttle} = functionConfig

  const functionResource: BlueprintQueueFunctionResource = {
    ...defineBaseFunction(functionConfig, {skipValidation: true}),
    type: 'sanity.function.queue',
    ...(concurrency !== undefined && {concurrency}),
    ...(debounce !== undefined && {debounce: createDebounceObject(debounce)}),
    ...(event !== undefined && {event: toContentLakeEvent(event)}),
    ...(maxAttempts !== undefined && {maxAttempts}),
    ...(throttle !== undefined && {throttle: createThrottleObject(throttle)}),
  }

  runValidation(functionResource, () => validateQueueFunction(functionResource))

  return functionResource
}
