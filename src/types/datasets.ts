import type {BlueprintProjectResourceLifecycle, BlueprintResource, BlueprintResourceLifecycleConfig, ResourceRef} from '../index.js'
import type {DatasetResourceType} from './resource-types.js'

/**
 * The ACL mode for a dataset.
 * @category Resource Types
 */
export type AclMode = 'public' | 'private' | 'custom'

/**
 * Represents a Dataset resource.
 * @see https://www.sanity.io/docs/content-lake/datasets
 * @category Resource Types
 */
export interface BlueprintDatasetResource extends BlueprintResource<BlueprintProjectResourceLifecycle> {
  type: DatasetResourceType
  /** The name of the dataset. Must be unique within a project. */
  datasetName: string
  /** The dataset description */
  description?: string
  /**
   * The ACL mode to set for the dataset. Defaults to public.
   */
  aclMode: AclMode

  /**
   * The project ID of the project that contains your Dataset.
   *
   * The `project` attribute must be defined if your blueprint is scoped to an organization.
   */
  project?: string
}

/**
 * Configuration for a Dataset resource.
 * @see https://www.sanity.io/docs/content-lake/datasets
 * @category Resource Types
 * @interface
 */
export type BlueprintDatasetConfig = Omit<BlueprintDatasetResource, 'type' | 'datasetName' | 'aclMode' | 'project' | 'lifecycle'> & {
  /**
   * The name of the dataset. Must be unique within a project.
   * @defaultValue The `name` of the resource
   */
  datasetName?: string
  /**
   * The ACL mode to set for the dataset. Defaults to public.
   * @hidden
   */
  aclMode?: AclMode
  /** The visibility to set for the dataset. Defaults to public. */
  visibility?: AclMode
  /**
   * The project that contains the dataset: a project resource from {@link defineProject} or {@link referenceProject}, or a
   * project ID.
   *
   * The `project` attribute must be defined if your blueprint is scoped to an organization.
   */
  project?: string | ResourceRef<'sanity.project'>
  /** How deploys and destroys treat the resource, and which resources it depends on */
  lifecycle?: BlueprintResourceLifecycleConfig<BlueprintProjectResourceLifecycle>
}
