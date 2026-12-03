import type {BlueprintResource} from '../index.js'

/**
 * Additional configuration on a Blueprint that overrides the normal configuration
 * @internal
 */
export interface BlueprintsApiConfig {
  organizationId: string
  projectId: string
  stackId: string
}

/**
 * A key-value pair that will be output from a Blueprint
 * @internal
 */
export interface BlueprintOutput {
  name: string
  value: string
}

/**
 * A representation of a Blueprint document
 * @category Blueprint Internals
 */
export interface Blueprint {
  $schema: string
  blueprintVersion: string
  resources?: BlueprintResource[]
  values?: Record<string, unknown>
  outputs?: BlueprintOutput[]
}

/**
 * The result of defining a blueprint with `defineBlueprint`
 * @internal
 */
export type BlueprintModule = ((args?: unknown) => Blueprint) &
  Partial<BlueprintsApiConfig> & {
    /**
     * Returns the blueprint, and waits for it when `defineBlueprint` was given an async function. Calling the module
     * itself throws for an async function, so loaders that don't know about `load` fail instead of reading a promise as
     * an empty blueprint.
     */
    load?: (args?: unknown) => Promise<Blueprint>
  }
