import type {BlueprintProjectResourceLifecycle, BlueprintResource, BlueprintResourceLifecycleConfig, ResourceRef} from '../index.js'
import type {RoleResourceType} from './resource-types.js'

/**
 * A permission definition for a role.
 * @category Resource Types
 * @expand
 */
export interface RolePermission {
  /** Predefined permission name (e.g., 'sanity-all-documents'), or a reference to a permission in the blueprint (e.g., '$.resources.articles-only') */
  name: string
  /** Permission action (e.g., 'read', 'mode') */
  action: string
  /** Additional parameters for the permission */
  params?: Record<string, unknown>
}

/**
 * A permission that a role grants, as passed to {@link defineRole}.
 * @category Resource Types
 * @expand
 * @interface
 */
export type RolePermissionConfig = Omit<RolePermission, 'name'> & {
  /**
   * Predefined permission name (e.g., 'sanity-all-documents'), or a permission in the blueprint: the resource that
   * {@link definePermission} or {@link defineContentResource} returns, or a reference such as `$.resources.articles-only`
   */
  name: string | ResourceRef<'sanity.access.permission'>
}

/**
 * A custom role resource
 * @category Resource Types
 */
export interface BlueprintRoleResource extends BlueprintResource<BlueprintProjectResourceLifecycle> {
  type: RoleResourceType
  title: string
  description?: string
  appliesToUsers: boolean
  appliesToRobots: boolean
  permissions: RolePermission[]
}

/**
 * Configuration for a custom role.
 * @category Resource Types
 */
export interface BlueprintRoleConfig extends Omit<BlueprintRoleResource, 'type' | 'permissions' | 'lifecycle'> {
  /**
   * The project that the role belongs to: a project resource from {@link defineProject} or {@link referenceProject}, or a
   * project ID. Without it, the role belongs to the scope of the stack.
   */
  project?: string | ResourceRef<'sanity.project'>
  permissions: RolePermissionConfig[]
  /** How deploys and destroys treat the resource, and which resources it depends on */
  lifecycle?: BlueprintResourceLifecycleConfig<BlueprintProjectResourceLifecycle>
}

/**
 * A custom role resource that is tied to a specific project
 * @category Resource Types
 */
export interface BlueprintProjectRoleResource extends BlueprintRoleResource {
  resourceType: 'project'
  resourceId: string
}
