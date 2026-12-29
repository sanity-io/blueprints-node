import type {
  BlueprintDocumentFunctionConfigEvent,
  BlueprintDocumentFunctionResourceEvent,
  BlueprintDurableFunctionEventConfig,
  BlueprintDurableFunctionResourceEvent,
  BlueprintMediaLibraryFunctionResourceEvent,
  BlueprintScheduledFunctionConfigEvent,
  BlueprintScheduledFunctionExplicitResourceEvent,
  BlueprintScheduledFunctionExpressionResourceEvent,
  BlueprintScheduledFunctionResourceEvent,
} from '../../index.js'
import type {
  BlueprintFunctionDocumentEvent,
  BlueprintFunctionMediaLibraryEvent,
  BlueprintFunctionQueueConfig,
  BlueprintFunctionResourceContentLakeEvent,
  BlueprintFunctionSyncTagInvalidateEvent,
  BlueprintQueueFunctionResource,
} from '../../types/functions/index.js'
import {createDebounceObject} from '../../utils/debounce.js'
import {toContentLakeEvent, toDocumentEvent, toSyncTagInvalidateEvent} from '../../utils/function-events.js'
import {parseScheduledExpression} from '../../utils/schedule-parser.js'
import {createThrottleObject} from '../../utils/throttle.js'
import {BASE_EVENT_KEYS} from './base-event.js'

type DocumentFunctionEventKey = keyof BlueprintDocumentFunctionResourceEvent
type MediaLibraryFunctionEventKey = keyof BlueprintMediaLibraryFunctionResourceEvent
type ScheduledFunctionEventKey =
  | keyof BlueprintScheduledFunctionExplicitResourceEvent
  | keyof BlueprintScheduledFunctionExpressionResourceEvent

export const DOCUMENT_EVENT_KEYS = new Set<DocumentFunctionEventKey>(['includeAllVersions', 'resource', ...BASE_EVENT_KEYS.values()])
const MEDIA_LIBRARY_EVENT_KEYS = new Set<MediaLibraryFunctionEventKey>(['resource', ...BASE_EVENT_KEYS.values()])
const SCHEDULED_EVENT_KEYS = new Set<ScheduledFunctionEventKey>(['minute', 'hour', 'dayOfWeek', 'month', 'dayOfMonth', 'expression'])

/**
 * Builds a document function event from event properties.
 * Filters out non-event properties, defaults `on` to `['publish']` and turns a dataset resource into the event resource.
 * @param event Document event properties
 * @returns The event of the function resource
 * @internal
 */
export function buildDocumentEvent(event: BlueprintDocumentFunctionConfigEvent): BlueprintDocumentFunctionResourceEvent {
  const cleanEvent: BlueprintDocumentFunctionConfigEvent = Object.fromEntries(
    Object.entries(event).filter(([key]) => DOCUMENT_EVENT_KEYS.has(key as DocumentFunctionEventKey)),
  )

  return toDocumentEvent({
    on: cleanEvent.on || ['publish'],
    ...cleanEvent,
  })
}

/**
 * Builds a media library function event from event properties.
 * Filters out non-event properties and defaults `on` to `['publish']`.
 * @param event Media library event properties
 * @returns The event of the function resource
 * @internal
 */
export function buildMediaLibraryEvent(event: BlueprintMediaLibraryFunctionResourceEvent): BlueprintMediaLibraryFunctionResourceEvent {
  const cleanEvent = Object.fromEntries(
    Object.entries(event).filter(([key]) => MEDIA_LIBRARY_EVENT_KEYS.has(key as MediaLibraryFunctionEventKey)),
  ) as BlueprintMediaLibraryFunctionResourceEvent

  return {
    on: cleanEvent.on || ['publish'],
    ...cleanEvent,
  }
}

/**
 * Builds a scheduled function event from event properties.
 * Filters out non-event properties and normalizes `expression` to explicit cron fields.
 * @param event Scheduled event properties
 * @returns The event of the function resource
 * @internal
 */
export function buildScheduledEvent(event: BlueprintScheduledFunctionConfigEvent): BlueprintScheduledFunctionResourceEvent {
  const cleanEvent = Object.fromEntries(
    Object.entries(event).filter(([key]) => SCHEDULED_EVENT_KEYS.has(key as ScheduledFunctionEventKey)),
  ) as BlueprintScheduledFunctionConfigEvent

  if ('expression' in cleanEvent && typeof cleanEvent.expression === 'string') {
    return cronStringToExplicitEvent(parseScheduledExpression(cleanEvent.expression))
  }
  return cleanEvent as BlueprintScheduledFunctionResourceEvent
}

/**
 * Builds the event of a queue function. Same as the event of the matching non-queued function, with `type` kept
 * because the queue event is keyed by it.
 * @param event A document, media library or sync tag invalidate event
 * @returns The event of the queue function resource
 * @internal
 */
export function buildQueueEvent(
  event: BlueprintFunctionDocumentEvent | BlueprintFunctionMediaLibraryEvent | BlueprintFunctionSyncTagInvalidateEvent,
): BlueprintFunctionResourceContentLakeEvent {
  switch (event.type) {
    case 'document':
      return {...buildDocumentEvent(event), type: 'document'}
    case 'media-library':
      return {...buildMediaLibraryEvent(event), type: 'media-library'}
    case 'sync-tag-invalidate':
      return {...toSyncTagInvalidateEvent(event), type: 'sync-tag-invalidate'}
  }
}

/**
 * Builds the queue fields of a queue function resource: a numeric `concurrency` becomes `{limit}`, and durations in
 * `debounce` and `throttle` are parsed to seconds. Fields that aren't set are left out so the functions service defaults apply.
 * @param queue The queue configuration passed to `defineFunction`, where `true` means the service defaults
 * @returns The queue fields of the function resource
 * @internal
 */
export function buildQueueFields(
  queue: true | BlueprintFunctionQueueConfig,
): Pick<BlueprintQueueFunctionResource, 'concurrency' | 'debounce' | 'throttle' | 'maxAttempts'> {
  if (queue === true) return {}
  const {concurrency, debounce, throttle, maxAttempts} = queue
  return {
    ...(concurrency !== undefined && {concurrency: typeof concurrency === 'number' ? {limit: concurrency} : concurrency}),
    ...(debounce !== undefined && {debounce: createDebounceObject(debounce)}),
    ...(throttle !== undefined && {throttle: createThrottleObject(throttle)}),
    ...(maxAttempts !== undefined && {maxAttempts}),
  }
}

/**
 * For ContentLake events - turns a dataset resource in a Durable event source into the dataset the event listens to.
 * For Scheduled events - builds a scheduled function event from event properties &
 * filters out non-event properties and normalizes `expression` to explicit cron fields.
 * @param event The event options that were passed to a definer
 * @returns The event of the function resource
 * @internal
 */
export function toDurableFunctionEvent(event: BlueprintDurableFunctionEventConfig): BlueprintDurableFunctionResourceEvent {
  if (typeof event !== 'object' || event === null) return event
  if (event.type === 'document' || event.type === 'sync-tag-invalidate') return toContentLakeEvent(event)
  if (event.type === 'schedule') {
    return {...buildScheduledEvent(event), type: 'schedule', ...(event?.timezone && {timezone: event.timezone})}
  }
  return event
}

/**
 * Converts a cron expression string (minute hour dayOfMonth month dayOfWeek) to explicit event fields.
 * @param cron Cron string with five space-separated fields
 * @returns Explicit scheduled event with minute, hour, dayOfMonth, month, dayOfWeek
 */
function cronStringToExplicitEvent(cron: string): BlueprintScheduledFunctionExplicitResourceEvent {
  const parts = cron.trim().split(/\s+/)
  if (parts.length !== 5) {
    throw new Error(`Invalid cron string: expected 5 fields, got ${parts.length}`)
  }
  const [minute, hour, dayOfMonth, month, dayOfWeek] = parts
  return {minute, hour, dayOfMonth, month, dayOfWeek}
}
