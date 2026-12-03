import {
  type BlueprintCrossStackReferenceConfig,
  type BlueprintCrossStackReferenceResource,
  type BlueprintError,
  type BlueprintRobotTokenConfig,
  type BlueprintRobotTokenResource,
  type RobotTokenMembership,
  type RobotTokenMembershipConfig,
  referenceResource,
  validateRobotToken,
} from '../index.js'
import {toLifecycle, toReference} from '../utils/references.js'
import {runValidation} from '../utils/validation.js'

/**
 * Defines a Robot Token for automated access. Has a token property provided during deployment that can be referenced by other resources.
 *
 * @example
 * ```ts
 * defineRobotToken({
 *   name: 'my-robot',
 *   memberships: [{
 *     project: 'my-project-id',
 *     roleNames: ['editor'],
 *   }],
 * })
 * ```
 *
 * @example Cross-resource references
 * ```ts
 * const role = defineRole({
 *   name: 'ci-deploy-role',
 *   title: 'CI Deploy Role',
 *   appliesToRobots: true,
 *   appliesToUsers: false,
 *   permissions: [{name: 'sanity-project-cors', action: 'create'}],
 * })
 *
 * defineRobotToken({
 *   name: 'ci-robot',
 *   label: 'CI Deploy Robot',
 *   memberships: [{
 *     roleNames: [role],
 *   }],
 * })
 * ```
 * @param parameters The robot token configuration
 * @public
 * @category Definers
 * @expandType BlueprintRobotTokenConfig
 * @returns The robot token resource
 */
export function defineRobotToken(parameters: BlueprintRobotTokenConfig): BlueprintRobotTokenResource {
  const {project, memberships, lifecycle, ...rest} = parameters
  const label = parameters.label || parameters.name

  const robotResource: BlueprintRobotTokenResource = {
    ...rest,
    label,
    type: 'sanity.access.robot',
    // malformed memberships pass through untouched, so validation reports them instead of throwing here
    memberships: Array.isArray(memberships) ? memberships.map(toMembership) : memberships,
  }
  if (project !== undefined) {
    robotResource.resourceType = 'project'
    robotResource.resourceId = toReference(project)
  }
  if (lifecycle) robotResource.lifecycle = toLifecycle(lifecycle)

  runValidation(robotResource, () => [
    ...validateProjectScope(parameters, 'Robot token'),
    ...(Array.isArray(memberships) ? memberships.flatMap((membership) => validateProjectScope(membership, 'Membership')) : []),
    ...validateRobotToken(robotResource),
  ])

  return robotResource
}

/**
 * `project` sets `resourceType` and `resourceId`, so it can't be combined with them.
 * @param scope The robot token or membership options that were passed to the definer
 * @param label The label used as the prefix of error messages
 * @returns A list of validation errors
 */
function validateProjectScope(scope: unknown, label: string): BlueprintError[] {
  if (typeof scope !== 'object' || scope === null || !('project' in scope) || scope.project === undefined) return []
  if (!('resourceType' in scope) && !('resourceId' in scope)) return []
  return [{type: 'invalid_value', message: `${label} \`project\` can't be combined with \`resourceType\` or \`resourceId\``}]
}

function toMembership(membership: RobotTokenMembershipConfig): RobotTokenMembership {
  if (typeof membership !== 'object' || membership === null) return membership
  const {project, roleNames, ...rest} = membership
  const result: RobotTokenMembership = {
    ...rest,
    roleNames: Array.isArray(roleNames) ? roleNames.map((role) => toReference(role)) : roleNames,
  }
  if (project !== undefined) {
    result.resourceType = 'project'
    result.resourceId = toReference(project)
  }
  return result
}

/**
 * Creates a reference to a robot token in another stack.
 *
 * @example
 * ```ts
 * referenceRobotToken({
 *   name: 'editor-token',
 *   stack: 'editorial',
 * })
 * ```
 *
 * @public
 * @category Referencers
 * @expandType BlueprintCrossStackReferenceConfig
 * @param params The parameters for referencing the robot token
 * @returns The robot token reference
 */
export function referenceRobotToken({
  name,
  stack,
  localName,
}: BlueprintCrossStackReferenceConfig): BlueprintCrossStackReferenceResource<'sanity.access.robot'> {
  return referenceResource({name, stack, localName, type: 'sanity.access.robot'})
}
