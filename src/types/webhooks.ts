import type {BlueprintProjectResourceLifecycle, BlueprintResource, BlueprintResourceLifecycleConfig, ResourceRef} from '../index.js'

/**
 * Types of events that can trigger a webhook
 * @category Resource Types
 */
export type WebhookTrigger = 'create' | 'update' | 'delete'

/**
 * A webhook resource definition
 * @category Resource Types
 */
export interface BlueprintDocumentWebhookResource extends BlueprintResource<BlueprintProjectResourceLifecycle> {
  type: 'sanity.project.webhook'
  project?: string
  /**
   * Display name shown in the Sanity dashboard
   * @defaultValue The `name` of the resource
   */
  displayName?: string
  description?: string | null
  url: string
  on: WebhookTrigger[]
  filter?: string
  projection?: string
  status?: 'enabled' | 'disabled'
  httpMethod?: 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'GET'
  headers?: Record<string, string>
  includeDrafts?: boolean
  includeAllVersions?: boolean
  secret?: string
  dataset: string
  /** Must start with 'v' and use the format YYYY-MM-DD */
  apiVersion: string
}

/**
 * Configuration for a webhook
 * @category Resource Types
 * @interface
 */
export type BlueprintDocumentWebhookConfig = Omit<BlueprintDocumentWebhookResource, 'type' | 'project' | 'dataset' | 'lifecycle'> & {
  /**
   * The project that contains the webhook: a project resource from {@link defineProject} or {@link referenceProject}, or a
   * project ID.
   *
   * The `project` attribute must be defined if your blueprint is scoped to an organization.
   */
  project?: string | ResourceRef<'sanity.project'>
  /**
   * The dataset the webhook listens to: a dataset resource from {@link defineDataset} or {@link referenceDataset}, or the
   * name of a dataset.
   */
  dataset: string | ResourceRef<'sanity.project.dataset'>
  /** How deploys and destroys treat the resource, and which resources it depends on */
  lifecycle?: BlueprintResourceLifecycleConfig<BlueprintProjectResourceLifecycle>
}
