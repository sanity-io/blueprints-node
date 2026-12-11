import {
  type BlueprintContentResourceConfig,
  type BlueprintPermissionConfig,
  type BlueprintPermissionResource,
  validateContentResource,
  validatePermission,
} from '../index.js'
import {toLifecycle, toReference} from '../utils/references.js'
import {runValidation} from '../utils/validation.js'

/**
 * Defines a custom permission that roles can grant, in the shape of the Access API.
 *
 * Deploying Permissions via Blueprints is experimental. This feature is stabilizing but may still be subject to breaking changes.
 *
 * @example
 * ```ts
 * definePermission({
 *   name: 'articles-only',
 *   permissionType: 'sanity.document.filter.mode',
 *   config: {filter: '_type == "article"'},
 * })
 * ```
 *
 * @example Grant the permission with a role
 * ```ts
 * const articlesOnly = definePermission({
 *   name: 'articles-only',
 *   title: 'Articles only',
 *   description: 'Access to article documents',
 *   permissionType: 'sanity.document.filter',
 *   config: {filter: '_type == "article"'},
 * })
 *
 * defineRole({
 *   name: 'article-editor',
 *   title: 'Article editor',
 *   appliesToUsers: true,
 *   appliesToRobots: false,
 *   permissions: [
 *     {name: 'sanity-project', action: 'read'},
 *     {name: articlesOnly, action: 'read'},
 *     {name: articlesOnly, action: 'update'},
 *   ],
 * })
 * ```
 * @param parameters The configuration of the permission
 * @public
 * @beta
 * @category Definers
 * @expandType BlueprintPermissionConfig
 * @returns The permission resource
 */
export function definePermission(parameters: BlueprintPermissionConfig): BlueprintPermissionResource {
  const {project, lifecycle, ...rest} = parameters

  const permissionResource: BlueprintPermissionResource = {
    ...rest,
    type: 'sanity.access.permission',
  }
  if (project !== undefined) permissionResource.project = toReference(project)
  if (lifecycle) permissionResource.lifecycle = toLifecycle(lifecycle)

  runValidation(permissionResource, () => validatePermission(permissionResource))

  return permissionResource
}

/**
 * Defines a content resource as the Manage UI makes it: a custom permission of type `sanity.document.filter.mode`.
 *
 * Deploying Permissions via Blueprints is experimental. This feature is stabilizing but may still be subject to breaking changes.
 *
 * @example
 * ```ts
 * defineContentResource({
 *   name: 'movies',
 *   documentTypes: ['movie'],
 * })
 * // config.filter: '_type == "movie"'
 * ```
 *
 * @example Document types and a filter
 * ```ts
 * defineContentResource({
 *   name: 'london-posts',
 *   title: 'London posts',
 *   documentTypes: ['post', 'event'],
 *   filter: 'branch == "london"',
 * })
 * // config.filter: '_type in ["post", "event"] && (branch == "london")'
 * ```
 * @param parameters The configuration of the content resource
 * @public
 * @beta
 * @category Definers
 * @expandType BlueprintContentResourceConfig
 * @returns The permission resource
 */
export function defineContentResource(parameters: BlueprintContentResourceConfig): BlueprintPermissionResource {
  const {documentTypes, filter, ...permission} = parameters

  const permissionResource = definePermission({
    ...permission,
    permissionType: 'sanity.document.filter.mode',
    config: {filter: contentResourceFilter(documentTypes, filter)},
  })

  runValidation(permissionResource, () => validateContentResource(parameters))

  return permissionResource
}

function contentResourceFilter(documentTypes: unknown, filter?: string): string {
  const types = Array.isArray(documentTypes) ? documentTypes.map((type) => JSON.stringify(type)) : []
  const typeClause = types.length > 1 ? `_type in [${types.join(', ')}]` : types.length === 1 ? `_type == ${types[0]}` : ''

  if (!typeClause) return filter ?? ''
  return filter ? `${typeClause} && (${filter})` : typeClause
}
