import {
  type BlueprintDashboardConfigConfig,
  type BlueprintDashboardConfigResource,
  type BlueprintMediaLibraryConfigConfig,
  type BlueprintMediaLibraryConfigResource,
  validateDashboardConfig,
  validateMediaLibraryConfig,
} from '../index.js'
import {runValidation} from '../utils/validation.js'

/**
 * Defines a singleton Media Library configuration.
 *
 * Configuring the Media Library via Blueprints is experimental. This may be subject to breaking changes.
 *
 * @remarks
 * The Media Library is a Sanity-owned singleton, so this resource carries no
 * application identity of its own — only the config `root` and its `fields`.
 * The provider resolves the organization's media library installation id at
 * deploy time.
 *
 * @example
 * ```ts
 * defineMediaLibraryConfig({
 *   name: 'media-library',
 *   root: './media-library',
 *   fields: [{name: 'brand', title: 'Brand', src: './src/fields/brand.tsx'}],
 * })
 * ```
 * @param config The Media Library configuration
 * @public
 * @beta
 * @category Definers
 * @expandType BlueprintMediaLibraryConfigConfig
 * @returns The Media Library configuration resource
 */
export function defineMediaLibraryConfig(config: BlueprintMediaLibraryConfigConfig): BlueprintMediaLibraryConfigResource {
  const resource = {
    ...config,
    type: 'sanity.installation.config',
    appType: 'media-library',
  } satisfies BlueprintMediaLibraryConfigResource

  runValidation(() => validateMediaLibraryConfig(resource))

  return resource
}

/**
 * Defines an organization's Dashboard configuration.
 *
 * Configuring the Dashboard via Blueprints is experimental. This may be subject to breaking changes.
 *
 * @remarks
 * An organization has one Dashboard, so the resource name is fixed and the
 * config builds from the blueprint directory. The provider resolves the
 * organization's Dashboard at deploy time.
 *
 * @example
 * ```ts
 * defineDashboard({
 *   src: './src/dashboard.ts',
 * })
 * ```
 * @param config The Dashboard configuration
 * @public
 * @beta
 * @category Definers
 * @expandType BlueprintDashboardConfigConfig
 * @returns The Dashboard configuration resource
 */
export function defineDashboard(config: BlueprintDashboardConfigConfig): BlueprintDashboardConfigResource {
  const resource = {
    ...config,
    name: 'dashboard',
    root: '.',
    type: 'sanity.installation.config',
    appType: 'dashboard',
  } satisfies BlueprintDashboardConfigResource

  runValidation(() => validateDashboardConfig(resource))

  return resource
}
