import {
  type BlueprintCrossStackReferenceConfig,
  type BlueprintCrossStackReferenceResource,
  type BlueprintProjectRoleResource,
  type BlueprintRoleConfig,
  type BlueprintRoleResource,
  type RolePermission,
  type RolePermissionConfig,
  referenceResource,
  validateProjectRole,
  validateRole,
} from '../index.js'
import {toLifecycle, toReference} from '../utils/references.js'
import {runValidation} from '../utils/validation.js'

/**
 * Defines a role that is scoped to the same resource as the blueprint.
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
 * @param parameters The configuration of the role
 * @public
 * @category Definers
 * @expandType BlueprintRoleConfig
 * @returns The role resource
 */
export function defineRole(parameters: BlueprintRoleConfig): BlueprintRoleResource {
  const roleResource = buildRoleResource(parameters)

  runValidation(roleResource, () => validateRole(roleResource))

  return roleResource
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
 *
 * @example Cross-resource references
 * ```ts
 * const role = defineProjectRole('my-project-id', {
 *   name: 'ci-deploy-role',
 *   title: 'CI Deploy Role',
 *   appliesToRobots: true,
 *   appliesToUsers: false,
 *   permissions: [{
 *     name: 'sanity-project-cors',
 *     action: 'create',
 *   }, {
 *     name: 'sanity-project-cors',
 *     action: 'delete',
 *   }],
 * })
 *
 * defineRobotToken({
 *   name: 'ci-robot',
 *   memberships: [{
 *     resourceType: 'project',
 *     resourceId: 'my-project-id',
 *     roleNames: [role],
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
  const roleResource = buildRoleResource(parameters)

  const projectRoleResource: BlueprintProjectRoleResource = {
    ...roleResource,
    resourceType: 'project',
    resourceId: projectId,
  }

  runValidation(projectRoleResource, () => validateProjectRole(projectRoleResource))

  return projectRoleResource
}

/**
 * Creates a reference to a role in another stack.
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
