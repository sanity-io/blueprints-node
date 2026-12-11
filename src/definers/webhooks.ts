import {type BlueprintDocumentWebhookConfig, type BlueprintDocumentWebhookResource, validateDocumentWebhook} from '../index.js'
import {toLifecycle, toReference} from '../utils/references.js'
import {runValidation} from '../utils/validation.js'

/**
 * Defines a webhook that is called when document changes occur.
 *
 * @example
 * ```ts
 * defineDocumentWebhook({
 *   name: 'my-webhook',
 *   on: ['create'],
 *   url: 'https://example.com/webhook',
 *   projection: '{_id}',
 *   dataset: 'production',
 *   apiVersion: 'v2026-01-01',
 * })
 * ```
 *
 * @example All options
 * ```ts
 * defineDocumentWebhook({
 *   name: 'sync-webhook',
 *   url: 'https://example.com/sync',
 *   on: ['create', 'update', 'delete'],
 *   dataset: 'production',
 *   apiVersion: 'v2026-01-01',
 *   filter: "_type == 'product'",
 *   projection: '{_id, title, slug}',
 *   httpMethod: 'POST',
 *   headers: {'X-Custom-Header': 'value'},
 *   secret: 'my-webhook-secret',
 *   includeDrafts: false,
 *   status: 'enabled',
 * })
 * ```
 *
 * @example For a dataset in the blueprint
 * ```ts
 * const dataset = defineDataset({name: 'production'})
 *
 * defineDocumentWebhook({
 *   name: 'my-webhook',
 *   on: ['create'],
 *   url: 'https://example.com/webhook',
 *   dataset,
 *   apiVersion: 'v2026-01-01',
 * })
 * ```
 * @param parameters The webhook configuration
 * @public
 * @category Definers
 * @expandType BlueprintDocumentWebhookConfig
 * @returns The webhook resource
 */
export function defineDocumentWebhook(parameters: BlueprintDocumentWebhookConfig): BlueprintDocumentWebhookResource {
  const {project, dataset, lifecycle, ...rest} = parameters

  const webhookResource: BlueprintDocumentWebhookResource = {
    ...rest,
    // default the display name
    displayName: parameters.displayName || parameters.name.substring(0, 100),
    dataset: toReference(dataset),
    type: 'sanity.project.webhook',
  }
  if (project !== undefined) webhookResource.project = toReference(project)
  if (lifecycle) webhookResource.lifecycle = toLifecycle(lifecycle)

  runValidation(webhookResource, () => validateDocumentWebhook(webhookResource))

  return webhookResource
}
