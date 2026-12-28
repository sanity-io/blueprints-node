import {buildScheduledEvent} from '../definers/functions/events.js'
import type {
  BlueprintDocumentFunctionConfigEvent,
  BlueprintDocumentFunctionResourceEvent,
  BlueprintDurableFunctionEventConfig,
  BlueprintDurableFunctionResourceEvent,
  BlueprintFunctionContentLakeEventConfig,
  BlueprintFunctionEventDatasetConfig,
  BlueprintFunctionResourceContentLakeEvent,
  BlueprintFunctionResourceEventResourceDataset,
  BlueprintSyncTagInvalidateFunctionConfigEvent,
  BlueprintSyncTagInvalidateFunctionResourceEvent,
} from '../types/functions/index.js'
import {isResourceRef, toReference} from './references.js'

/**
 * Turns a dataset resource into the dataset that a function event listens to. Event resources are returned as they are.
 * @param resource A dataset resource, or an event resource such as `{type: 'dataset', id: 'abc123.production'}`
 * @returns The event resource
 * @internal
 */
export function toEventDataset(resource: BlueprintFunctionEventDatasetConfig): BlueprintFunctionResourceEventResourceDataset {
  if (isResourceRef(resource) && resource.type === 'sanity.project.dataset') {
    return {type: 'dataset', id: toReference(resource, 'resourceId')}
  }
  return resource
}

/**
 * Turns a dataset resource in the event of a document function into the dataset the event listens to.
 * @param event The event options that were passed to a definer
 * @returns The event of the function resource
 * @internal
 */
export function toDocumentEvent(event: BlueprintDocumentFunctionConfigEvent): BlueprintDocumentFunctionResourceEvent {
  const {resource, ...rest} = event
  return resource === undefined ? rest : {...rest, resource: toEventDataset(resource)}
}

/**
 * Turns a dataset resource in the event of a sync tag invalidate function into the dataset the event listens to.
 * @param event The event options that were passed to a definer
 * @returns The event of the function resource
 * @internal
 */
export function toSyncTagInvalidateEvent(
  event: BlueprintSyncTagInvalidateFunctionConfigEvent,
): BlueprintSyncTagInvalidateFunctionResourceEvent {
  const {resource, ...rest} = event
  return resource === undefined ? rest : {...rest, resource: toEventDataset(resource)}
}

/**
 * Turns a dataset resource in a Content Lake event source into the dataset the event listens to.
 * @param event The event options that were passed to a definer
 * @returns The event of the function resource
 * @internal
 */
export function toContentLakeEvent(event: BlueprintFunctionContentLakeEventConfig): BlueprintFunctionResourceContentLakeEvent {
  // malformed events pass through untouched, so validation reports them instead of throwing here
  if (typeof event !== 'object' || event === null) return event
  if (event.type === 'document') return {...toDocumentEvent(event), type: 'document'}
  if (event.type === 'sync-tag-invalidate') return {...toSyncTagInvalidateEvent(event), type: 'sync-tag-invalidate'}
  return event
}

/**
 * Turns a dataset resource in a Durable event source into the dataset the event listens to.
 * @param event The event options that were passed to a definer
 * @returns The event of the function resource
 * @internal
 */
export function toDurableFunctionEvent(event: BlueprintDurableFunctionEventConfig): BlueprintDurableFunctionResourceEvent {
  if (typeof event !== 'object' || event === null) return event
  if (event.type === 'document' || event.type === 'sync-tag-invalidate') return {...toContentLakeEvent(event)}
  if (event.type === 'schedule') return {...buildScheduledEvent(event), type: 'schedule'}
  return event
}
