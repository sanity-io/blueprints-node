import type {BlueprintResource} from '../index.js'

/**
 * Represents an organization's Dashboard configuration resource.
 *
 * This feature is subject to breaking changes.
 *
 * @remarks
 * An organization has one Dashboard, so this resource carries no application
 * identity of its own. The provider resolves the organization's Dashboard at
 * deploy time.
 * @beta
 * @category Resource Types
 */
export interface BlueprintDashboardConfigResource extends BlueprintResource {
  type: 'sanity.dashboard.config'

  /** The config build directory, relative to the blueprint file. Set by the definer. */
  root: string

  /** The location of the configuration file, relative to the blueprint file. Default-exports a `defineDashboardConfig(...)` call. */
  src: string

  /** The config contract version of the CLI that built the config. Populated during deployment. */
  version?: string
}

/**
 * Configuration for an organization's Dashboard configuration resource.
 * @beta
 * @category Resource Types
 * @interface
 */
export type BlueprintDashboardConfigConfig = Pick<BlueprintDashboardConfigResource, 'src'>
