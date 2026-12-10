/**
 * `@sanity/blueprints/discovery`
 *
 * Looks up the deployed IDs and names of resources in a blueprint from studio and app code, by the name the resource
 * has in the blueprint.
 *
 * This entry point runs in the browser, so it is separate from `@sanity/blueprints`. To point one resource at another
 * inside a blueprint, pass the resource itself to the option, or use `reference()` from `@sanity/blueprints`.
 *
 * @categoryDescription Discovery
 * Look up deployed resources from studio and app code.
 * @module
 */

import type {
  CorsOriginResourceType,
  DatasetResourceType,
  ProjectResourceType,
  RoleResourceType,
  StudioResourceType,
} from '../types/resource-types.js'

/**
 * Looks up deployed resources by the name they have in the blueprint.
 *
 * Each lookup throws when the resource is missing, so a typo fails loudly instead of sending an unknown ID to the API.
 * @category Discovery
 */
export interface ResourceDiscovery {
  /** Looks up the ID of a CORS origin */
  cors: (name: string) => string
  /** Looks up the name of a dataset */
  dataset: (name: string) => string
  /** Looks up the ID of a project */
  project: (name: string) => string
  /** Looks up the name of a role */
  role: (name: string) => string
  /** Looks up the app ID of a studio */
  studio: (name: string) => string
}

/**
 * The shape of a resource in the discovery data that the CLI adds to the bundle and the deploy fills in
 */
interface DiscoveredResource {
  id: string
  name: string
  type: string
}

interface Lookup<Type extends string> {
  /** The resource type in the blueprint */
  type: Type
  /** Shown in error messages */
  label: string
  /** The deployed ID is prefixed with the project ID, as in `<projectId>:<name>` */
  projectPrefixed: boolean
}

// Typed with the names the resource types use, so a renamed type fails to compile here. Import them from
// `resource-types.ts` only: the resource types themselves load the Node types and would hide Node-only code from the
// browser typecheck.
const lookups: {
  cors: Lookup<CorsOriginResourceType>
  dataset: Lookup<DatasetResourceType>
  project: Lookup<ProjectResourceType>
  role: Lookup<RoleResourceType>
  studio: Lookup<StudioResourceType>
} = {
  cors: {type: 'sanity.project.cors', label: 'CORS origin', projectPrefixed: true},
  dataset: {type: 'sanity.project.dataset', label: 'dataset', projectPrefixed: true},
  project: {type: 'sanity.project', label: 'project', projectPrefixed: false},
  role: {type: 'sanity.access.role', label: 'role', projectPrefixed: false},
  studio: {type: 'sanity.studio', label: 'studio', projectPrefixed: false},
}

/**
 * The global the CLI's bindings module sets before any app code runs
 */
const DISCOVERY_GLOBAL = '__SANITY_RESOURCE_BINDINGS__'

function isDiscoveredResource(value: unknown): value is DiscoveredResource {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    typeof value.id === 'string' &&
    'name' in value &&
    typeof value.name === 'string' &&
    'type' in value &&
    typeof value.type === 'string'
  )
}

/**
 * Reads the discovery data at call time rather than on import, since the bundle can set it after this module loads
 * @returns The discovered resources, or `undefined` when the code does not run in a studio or app built for a blueprint
 */
function readDiscoveredResources(): DiscoveredResource[] | undefined {
  const value: unknown = Reflect.get(globalThis, DISCOVERY_GLOBAL)
  if (!Array.isArray(value)) return undefined
  return value.filter(isDiscoveredResource)
}

function createLookup<Type extends string>({type, label, projectPrefixed}: Lookup<Type>): (name: string) => string {
  return (name: string) => {
    if (typeof name !== 'string') {
      throw new TypeError(`Pass the name of the ${label} in the blueprint, as a string`)
    }

    const discovered = readDiscoveredResources()
    if (!discovered) {
      throw new Error(
        `Can't look up ${label} "${name}", as there is no resource discovery data here. ` +
          '`@sanity/blueprints/discovery` works in studios and apps that are deployed with a blueprint. ' +
          'Inside a blueprint, pass the resource itself to the option, or use `reference()` from `@sanity/blueprints`.',
      )
    }

    const found = discovered.find((resource) => resource.type === type && resource.name === name)
    if (found) {
      return projectPrefixed && found.id.includes(':') ? found.id.slice(found.id.indexOf(':') + 1) : found.id
    }

    if (discovered.length === 0) {
      throw new Error(
        `Can't find ${label} "${name}", as no resources have been discovered. ` +
          'Builds that have not been deployed with the blueprint, such as `sanity preview`, have no resources to look up.',
      )
    }

    const names = discovered.filter((resource) => resource.type === type).map((resource) => `"${resource.name}"`)
    throw new Error(
      names.length > 0
        ? `Can't find ${label} "${name}" in the blueprint. Known ${label}s: ${names.join(', ')}`
        : `Can't find ${label} "${name}", as the blueprint has no resources of type \`${type}\``,
    )
  }
}

/**
 * Looks up deployed resources by the name they have in the blueprint.
 *
 * Use it in studio and app code, such as `sanity.config.ts`. Inside a blueprint, pass the resource itself to the option,
 * or use `reference()` from `@sanity/blueprints` for options that take any string.
 *
 * @example
 * ```ts
 * import {resources} from '@sanity/blueprints/discovery'
 * import {defineConfig} from 'sanity'
 *
 * export default defineConfig({
 *   projectId: resources.project('my-project'),
 *   dataset: resources.dataset('production'),
 * })
 * ```
 * @category Discovery
 */
export const resources: ResourceDiscovery = {
  cors: createLookup(lookups.cors),
  dataset: createLookup(lookups.dataset),
  project: createLookup(lookups.project),
  role: createLookup(lookups.role),
  studio: createLookup(lookups.studio),
}
