import {type BlueprintDashboardConfigConfig, type BlueprintDashboardConfigResource, validateDashboardConfig} from '../index.js'
import {runValidation} from '../utils/validation.js'

/**
 * Defines an organization's Dashboard configuration.
 *
 * Configuring the Dashboard via Blueprints is experimental. This may be subject to breaking changes.
 *
 * @remarks
 * An organization has one Dashboard, so the resource name is fixed. The
 * provider resolves the organization's Dashboard at deploy time.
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
 * @hidden
 */
export function defineDashboard(config: BlueprintDashboardConfigConfig): BlueprintDashboardConfigResource {
  const resource = {
    ...config,
    name: 'dashboard',
    type: 'sanity.dashboard.config',
  } satisfies BlueprintDashboardConfigResource

  runValidation(resource, () => validateDashboardConfig(resource))

  return resource
}
