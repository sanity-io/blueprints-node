import {
  type BlueprintCrossStackReferenceConfig,
  type BlueprintCrossStackReferenceResource,
  type BlueprintProjectRoleResource,
  type BlueprintRoleConfig,
  type BlueprintRoleResource,
  type ResourceRef,
  type RolePermission,
  type RolePermissionConfig,
  referenceResource,
  validateProjectRole,
  validateRole,
} from '../index.js'
import {toLifecycle, toReference} from '../utils/references.js'
import {runValidation} from '../utils/validation.js'

/**
 * Defines a custom role. Set `project` to scope the role to a project. Without it, the role is scoped to the same resource
 * as the blueprint.
 *
 * @example
 * ```ts
 * defineRole({
 *   name: 'custom-robot-role',
 *   title: 'Custom Robot Role',
 *   appliesToRobots: true,
 *   appliesToUsers: false,
 *   permissions: [{
 *     name: 'sanity-project-cors',
 *     action: 'create',
 *   }],
 * })
 * ```
 *
 * @example All options
 * ```ts
 * defineRole({
 *   name: 'ci-deploy-role',
 *   title: 'CI Deploy Role',
 *   description: 'Permissions for CI/CD pipelines to manage CORS origins',
 *   appliesToRobots: true,
 *   appliesToUsers: false,
 *   permissions: [{
 *     name: 'sanity-project-cors',
 *     action: 'create',
 *   }, {
 *     name: 'sanity-project-cors',
 *     action: 'read',
 *   }, {
 *     name: 'sanity-project-cors',
 *     action: 'delete',
 *   }],
 * })
 * ```
 *
 * @example In a project, for a robot token
 * ```ts
 * const project = defineProject({name: 'my-project'})
 *
 * const role = defineRole({
 *   name: 'ci-deploy-role',
 *   title: 'CI Deploy Role',
 *   project,
 *   appliesToRobots: true,
 *   appliesToUsers: false,
 *   permissions: [{name: 'sanity-project-cors', action: 'create'}],
 * })
 *
 * defineRobotToken({
 *   name: 'ci-robot',
 *   memberships: [{project, roleNames: [role]}],
 * })
 * ```
 * @param parameters The configuration of the role
 * @public
 * @category Definers
 * @expandType BlueprintRoleConfig
 * @returns The role resource
 */
export function defineRole(parameters: BlueprintRoleConfig): BlueprintRoleResource {
  if (parameters.project !== undefined) return createProjectRole(parameters.project, parameters)

  const roleResource = buildRoleResource(parameters)

  runValidation(roleResource, () => validateRole(roleResource))

  return roleResource
}

function createProjectRole(project: string | ResourceRef<'sanity.project'>, parameters: BlueprintRoleConfig): BlueprintProjectRoleResource {
  const projectRoleResource: BlueprintProjectRoleResource = {
    ...buildRoleResource(parameters),
    resourceType: 'project',
    resourceId: toReference(project),
  }

  runValidation(projectRoleResource, () => validateProjectRole(projectRoleResource))

  return projectRoleResource
}

function buildRoleResource(parameters: BlueprintRoleConfig): BlueprintRoleResource {
  const roleResource: BlueprintRoleResource = {
    name: parameters.name,
    type: 'sanity.access.role',
    title: parameters.title,
    description: parameters.description,
    appliesToUsers: parameters.appliesToUsers,
    appliesToRobots: parameters.appliesToRobots,
    // malformed permissions pass through untouched, so validation reports them instead of throwing here
    permissions: Array.isArray(parameters.permissions) ? parameters.permissions.map(toRolePermission) : parameters.permissions,
  }

  if (parameters.lifecycle) {
    roleResource.lifecycle = toLifecycle(parameters.lifecycle)
  }

  return roleResource
}

function toRolePermission(permission: RolePermissionConfig): RolePermission {
  if (typeof permission !== 'object' || permission === null) return permission
  return {...permission, name: toReference(permission.name)}
}

/**
 * Defines a role that is scoped to the specified project.
 *
 * @deprecated Use {@link defineRole} with `project` instead.
 *
 * @example
 * ```ts
 * defineProjectRole('my-project-id', {
 *   name: 'viewer-role',
 *   title: 'Viewer',
 *   appliesToUsers: true,
 *   appliesToRobots: false,
 *   permissions: [{
 *     name: 'sanity-project-cors',
 *     action: 'read',
 *   }],
 * })
 * ```
 * @public
 * @category Definers
 * @expandType BlueprintRoleConfig
 * @param projectId The ID of the project to which the role will be scoped
 * @param parameters The configuration of the role
 * @returns The role resource
 */
export function defineProjectRole(projectId: string, parameters: BlueprintRoleConfig): BlueprintProjectRoleResource {
  return createProjectRole(projectId, parameters)
}

/**
 * Creates a reference to a role in another stack.
 *
 * The reference is for options in the blueprint and is resolved when the blueprint is deployed. To read the deployed
 * name of a role in studio or app code, use `resources.role()` from `@sanity/blueprints/discovery`.
 *
 * @example
 * ```ts
 * referenceRole({
 *   name: 'editor-role',
 *   stack: 'editorial',
 * })
 * ```
 *
 * @public
 * @category Referencers
 * @expandType BlueprintCrossStackReferenceConfig
 * @param params The parameters for referencing the role
 * @returns The role reference
 */
export function referenceRole({
  name,
  stack,
  localName,
}: BlueprintCrossStackReferenceConfig): BlueprintCrossStackReferenceResource<'sanity.access.role'> {
  return referenceResource({name, stack, localName, type: 'sanity.access.role'})
}
