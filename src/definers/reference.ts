import type {ResourceRef} from '../types/resources.js'
import {isResourceRef, toReference} from '../utils/references.js'

/**
 * Creates a `$.resources.<name>` reference to a resource in the blueprint, for options that take any string, such as the
 * `env` of a function. Options that point at a specific kind of resource, such as `project` or `robotToken`, take the
 * resource itself instead.
 *
 * Without an `attribute`, the reference resolves to the main identifier of the resource when the blueprint is deployed:
 * the ID of a project, the name of a dataset, role or permission, or the token of a robot token.
 *
 * The result is a `$.resources.<name>` string, not the ID or name itself, so it only works in the blueprint. To read the
 * deployed ID or name of a resource in studio or app code, use `resources` from `@sanity/blueprints/discovery`.
 *
 * @example
 * ```ts
 * const robot = defineRobotToken({
 *   name: 'reader',
 *   memberships: [{project: 'my-project-id', roleNames: ['viewer']}],
 * })
 *
 * defineDocumentFunction({
 *   name: 'sync',
 *   env: {READ_TOKEN: reference(robot, 'token')},
 * })
 * ```
 *
 * @example A dataset in another stack
 * ```ts
 * const dataset = referenceDataset({name: 'production', stack: 'shared'})
 *
 * defineDocumentFunction({
 *   name: 'sync',
 *   env: {DATASET_ID: reference(dataset, 'resourceId')},
 * })
 * ```
 * @param resource The resource that a definer or a referencer returned
 * @param attribute The attribute of the resource to reference, for example `token` or `resourceId`
 * @public
 * @category Referencers
 * @returns The reference, for example `$.resources.reader.token`
 */
export function reference(resource: ResourceRef, attribute?: string): string {
  if (!isResourceRef(resource)) {
    throw new TypeError('`reference()` needs a resource, as returned by a definer or a referencer')
  }
  return toReference(resource, attribute)
}
