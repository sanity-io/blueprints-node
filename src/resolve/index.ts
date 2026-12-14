/**
 * `@sanity/blueprints/resolve`
 *
 * A Blueprint declares resources. A Stack is its deployed counterpart.
 * {@link readBlueprint} reads local blueprint.
 * {@link readStack} reads remote stack.
 *
 * This entry point imports Node built-ins, so it is separate from `@sanity/blueprints`.
 *
 * @categoryDescription Resolve
 * These functions read a blueprint from disk, resolve the Stack it deploys to, and read that Stack from the Blueprints API.
 * @module
 */
export {
  BLUEPRINT_FILE_NAMES,
  findBlueprintDirectory,
  findBlueprintFile,
  loadBlueprintFile,
  readBlueprint,
} from './load.js'
export {
  DEFAULT_BLUEPRINTS_API_VERSION,
  mergeDeployedStack,
  readDeployedStack,
  readStack,
  StackReadError,
} from './stack.js'
export {
  readStackConfigFile,
  resolveStackConfig,
  STACK_CONFIG_DIR,
  STACK_CONFIG_FILE,
  stackIdsFromEnv,
  writeStackConfigFile,
} from './stack-config.js'
export * from './types.js'
