// The `type` of resources that browser code, such as `@sanity/blueprints/discovery`, needs to know about.
//
// Keep this file free of imports. The resource types import Vite and `@sanity/cli-build` types, which load the Node
// types, so browser code imports the names from here instead of from the resource types.

/**
 * @inline
 * @internal
 */
export type ProjectResourceType = 'sanity.project'

/**
 * @inline
 * @internal
 */
export type DatasetResourceType = 'sanity.project.dataset'

/**
 * @inline
 * @internal
 */
export type CorsOriginResourceType = 'sanity.project.cors'

/**
 * @inline
 * @internal
 */
export type RoleResourceType = 'sanity.access.role'

/**
 * @inline
 * @internal
 */
export type StudioResourceType = 'sanity.studio'
