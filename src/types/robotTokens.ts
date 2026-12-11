import type {BlueprintProjectResourceLifecycle, BlueprintResource, BlueprintResourceLifecycleConfig, ResourceRef} from './resources.js'

/**
 * Resource types that robot tokens can be attached to.
 * @internal
 */
export type RobotTokenResourceType = 'organization' | 'project'

/**
 * Defines the robot token's roles within a given resource. Membership scope defaults to the robot token's scope.
 * @category Resource Types
 * @expand
 */
export interface RobotTokenMembership {
  resourceType?: RobotTokenResourceType
  resourceId?: string
  roleNames: string[]
}

/**
 * A membership of a robot token, as passed to {@link defineRobotToken}.
 * @category Resource Types
 * @expand
 * @interface
 */
export type RobotTokenMembershipConfig = Omit<RobotTokenMembership, 'roleNames'> & {
  /**
   * The project that the membership belongs to: a project resource from {@link defineProject} or {@link referenceProject}, or a
   * project ID. Sets `resourceType` to `project` and `resourceId` to the project.
   */
  project?: string | ResourceRef<'sanity.project'>

  /**
   * The roles the robot token has: predefined role names such as `editor`, or roles in the blueprint, as the resource that
   * {@link defineRole} returns or a `$.resources.<name>` reference
   */
  roleNames: Array<string | ResourceRef<'sanity.access.role'>>
}

/**
 * A robot token that provides automated access.
 * @see https://www.sanity.io/docs/content-lake/http-auth#k4c21d7b829fe
 * @category Resource Types
 */
export interface BlueprintRobotTokenResource extends BlueprintResource<BlueprintProjectResourceLifecycle> {
  type: 'sanity.access.robot'
  /** A descriptive label for the robot token and its use case */
  label: string
  memberships: RobotTokenMembership[]

  resourceType?: RobotTokenResourceType
  resourceId?: string
}

/**
 * Configuration for a robot token that provides automated access.
 * @see https://www.sanity.io/docs/content-lake/http-auth#k4c21d7b829fe
 * @category Resource Types
 * @interface
 */
export type BlueprintRobotTokenConfig = Omit<BlueprintRobotTokenResource, 'type' | 'label' | 'memberships' | 'lifecycle'> & {
  /**
   * A descriptive label for the robot token and its use case
   * @defaultValue The `name` of the resource
   */
  label?: string
  /**
   * The project that the robot token belongs to: a project resource from {@link defineProject} or {@link referenceProject}, or a
   * project ID. Sets `resourceType` to `project` and `resourceId` to the project.
   */
  project?: string | ResourceRef<'sanity.project'>
  memberships: RobotTokenMembershipConfig[]
  /** How deploys and destroys treat the resource, and which resources it depends on */
  lifecycle?: BlueprintResourceLifecycleConfig<BlueprintProjectResourceLifecycle>
}
