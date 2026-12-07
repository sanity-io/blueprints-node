import {
  type BlueprintBaseFunctionConfig,
  type BlueprintBaseFunctionResource,
  type BlueprintDocumentFunctionResource,
  type BlueprintFunctionConfig,
  type BlueprintFunctionDocumentEvent,
  type BlueprintFunctionMediaLibraryEvent,
  type BlueprintFunctionResource,
  type BlueprintFunctionScheduleEvent,
  type BlueprintFunctionSyncTagInvalidateEvent,
  type BlueprintMediaLibraryAssetFunctionResource,
  type BlueprintPubSubFunctionResource,
  type BlueprintQueueFunctionResource,
  type BlueprintScheduledFunctionResource,
  type BlueprintSyncTagInvalidateFunctionResource,
  validateDocumentFunction,
  validateFunctionConfig,
  validateMediaLibraryAssetFunction,
  validatePubSubFunction,
  validateQueueFunction,
  validateScheduledFunction,
  validateSyncTagInvalidateFunction,
} from '../../index.js'
import {toSyncTagInvalidateEvent} from '../../utils/function-events.js'
import {runValidation} from '../../utils/validation.js'
import {defineBaseFunction} from './base.js'
import {buildDocumentEvent, buildMediaLibraryEvent, buildQueueEvent, buildQueueFields, buildScheduledEvent} from './events.js'

type QueueEvent = BlueprintFunctionDocumentEvent | BlueprintFunctionMediaLibraryEvent | BlueprintFunctionSyncTagInvalidateEvent

/** @hidden */
export function defineFunction(
  functionConfig: BlueprintBaseFunctionConfig & {sync?: false; event: BlueprintFunctionDocumentEvent; queue?: undefined},
): BlueprintDocumentFunctionResource
/** @hidden */
export function defineFunction(
  functionConfig: BlueprintBaseFunctionConfig & {sync?: false; event: BlueprintFunctionMediaLibraryEvent; queue?: undefined},
): BlueprintMediaLibraryAssetFunctionResource
/** @hidden */
export function defineFunction(
  functionConfig: BlueprintBaseFunctionConfig & {sync?: false; event: BlueprintFunctionSyncTagInvalidateEvent; queue?: undefined},
): BlueprintSyncTagInvalidateFunctionResource
/** @hidden */
export function defineFunction(
  functionConfig: BlueprintBaseFunctionConfig & {sync?: false; event: BlueprintFunctionScheduleEvent; queue?: undefined},
): BlueprintScheduledFunctionResource
/** @hidden */
export function defineFunction(
  functionConfig: BlueprintBaseFunctionConfig & {sync?: false; event?: QueueEvent; queue: NonNullable<BlueprintFunctionConfig['queue']>},
): BlueprintQueueFunctionResource
/** @hidden */
export function defineFunction(
  functionConfig: BlueprintBaseFunctionConfig & {sync: true; event?: undefined; queue?: undefined},
): BlueprintPubSubFunctionResource
/** @hidden */
export function defineFunction(
  functionConfig: BlueprintBaseFunctionConfig & {sync?: false; event?: undefined; queue?: undefined},
): BlueprintPubSubFunctionResource

// Overloads are matched in order, so the specific hidden ones come first and the public signature is the fallback.
/**
 * Defines a function. The trigger decides what kind of function it is: direct invoke (the default), `sync: true`, or an `event`.
 *
 * @remarks
 * A function has at most one trigger mode. `sync` can't be combined with `event` or `queue`.
 *
 * `event.type` is one of `document`, `media-library`, `sync-tag-invalidate` or `schedule`.
 * Scheduled functions belong to the organization, so they don't take a `project`.
 *
 * `queue` works with direct and event-triggered functions, but not with `schedule` events.
 * `queue: true` queues invocations with the service defaults. `queue.concurrency` can be a number, which is shorthand for `{limit: <number>}`.
 * Queue fields left out use the functions service defaults: `concurrency: {limit: 2, fifo: false}` and `maxAttempts: 3`.
 * Changing `concurrency.fifo` on a deployed function replaces its queue, and messages still waiting in the old queue are lost.
 *
 * Event-triggered functions can't be started through the Invoke API.
 *
 * @example
 * ```ts
 * defineFunction({
 *   name: 'send-email',
 * })
 * ```
 *
 * @example Synchronous invoke
 * ```ts
 * defineFunction({
 *   name: 'validate-order',
 *   sync: true,
 * })
 * ```
 *
 * @example Document event
 * ```ts
 * defineFunction({
 *   name: 'on-post-change',
 *   event: {
 *     type: 'document',
 *     on: ['create', 'update'],
 *     filter: "_type == 'post'",
 *     projection: '{_id, title}',
 *   },
 * })
 * ```
 *
 * @example Media library event
 * ```ts
 * defineFunction({
 *   name: 'process-uploads',
 *   event: {
 *     type: 'media-library',
 *     on: ['create'],
 *     resource: {type: 'media-library', id: 'my-media-library-id'},
 *   },
 * })
 * ```
 *
 * @example Sync tag invalidate event
 * ```ts
 * defineFunction({
 *   name: 'bust-caches',
 *   event: {type: 'sync-tag-invalidate'},
 * })
 * ```
 *
 * @example Scheduled event
 * ```ts
 * defineFunction({
 *   name: 'daily-cleanup',
 *   event: {type: 'schedule', expression: 'every day at 9am', timezone: 'Europe/Oslo'},
 * })
 * ```
 *
 * @example Queued invocations
 * ```ts
 * defineFunction({
 *   name: 'sync-inventory',
 *   queue: true,
 * })
 * ```
 *
 * @example Queued invocations with options
 * ```ts
 * defineFunction({
 *   name: 'sync-inventory',
 *   queue: {concurrency: 5, debounce: 10},
 * })
 * ```
 *
 * @example Queued event
 * ```ts
 * defineFunction({
 *   name: 'sync-posts',
 *   event: {type: 'document', on: ['update'], filter: "_type == 'post'"},
 *   queue: {concurrency: {limit: 1, fifo: true}, maxAttempts: 5},
 * })
 * ```
 * @param functionConfig The configuration for the function
 * @public
 * @category Definers
 * @expandType BlueprintFunctionConfig
 * @returns The validated function resource
 */
export function defineFunction(functionConfig: BlueprintFunctionConfig): BlueprintFunctionResource

export function defineFunction(functionConfig: BlueprintFunctionConfig): BlueprintFunctionResource {
  const configErrors = validateFunctionConfig(functionConfig)
  if (configErrors.length > 0) {
    // the config is unusable, so build a plain pubsub function to carry the errors
    const base: BlueprintBaseFunctionResource =
      typeof functionConfig === 'object' && functionConfig !== null
        ? defineBaseFunction(functionConfig, {skipValidation: true})
        : {type: 'sanity.function.pubsub', name: '', src: ''}
    const resource: BlueprintPubSubFunctionResource = {...base, type: 'sanity.function.pubsub'}
    runValidation(resource, () => configErrors)
    return resource
  }

  const {sync: _sync, event, queue, ...baseConfig} = functionConfig

  if (queue) {
    const resource: BlueprintQueueFunctionResource = {
      ...defineBaseFunction(baseConfig, {skipValidation: true}),
      type: 'sanity.function.queue',
      ...buildQueueFields(queue),
      // `schedule` with `queue` is rejected by validation above
      ...(event && event.type !== 'schedule' && {event: buildQueueEvent(event)}),
    }
    runValidation(resource, () => validateQueueFunction(resource))
    return resource
  }

  if (!event) {
    const resource: BlueprintPubSubFunctionResource = {
      ...defineBaseFunction(functionConfig, {skipValidation: true}),
      type: 'sanity.function.pubsub',
    }
    runValidation(resource, () => validatePubSubFunction(resource))
    return resource
  }

  switch (event?.type) {
    case 'document': {
      const resource: BlueprintDocumentFunctionResource = {
        ...defineBaseFunction(baseConfig, {skipValidation: true}),
        type: 'sanity.function.document',
        event: buildDocumentEvent(event),
      }
      runValidation(resource, () => validateDocumentFunction(resource))
      return resource
    }
    case 'media-library': {
      const resource: BlueprintMediaLibraryAssetFunctionResource = {
        ...defineBaseFunction(baseConfig, {skipValidation: true}),
        type: 'sanity.function.media-library.asset',
        event: buildMediaLibraryEvent(event),
      }
      runValidation(resource, () => validateMediaLibraryAssetFunction(resource))
      return resource
    }
    case 'sync-tag-invalidate': {
      const {type: _type, ...syncTagEvent} = event
      const resource: BlueprintSyncTagInvalidateFunctionResource = {
        ...defineBaseFunction(baseConfig, {skipValidation: true}),
        type: 'sanity.function.sync-tag-invalidate',
        ...(syncTagEvent.resource ? {event: toSyncTagInvalidateEvent(syncTagEvent)} : {}),
      }
      runValidation(resource, () => validateSyncTagInvalidateFunction(resource))
      return resource
    }
    case 'schedule': {
      const {timezone} = event
      const resource: BlueprintScheduledFunctionResource = {
        ...defineBaseFunction(baseConfig, {skipValidation: true, scopeType: 'organization'}),
        type: 'sanity.function.cron',
        event: buildScheduledEvent(event),
        ...(timezone && {timezone}),
      }
      runValidation(resource, () => validateScheduledFunction(resource))
      return resource
    }
  }
}
