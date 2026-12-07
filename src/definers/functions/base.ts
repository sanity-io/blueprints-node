import {type BlueprintBaseFunctionConfig, type BlueprintBaseFunctionResource, validateFunction} from '../../index.js'
import {toLifecycle, toReference} from '../../utils/references.js'
import {runValidation} from '../../utils/validation.js'

/**
 * Builds a base function resource with common properties.
 *
 * @param functionConfig The configuration for the function
 * @param options Optional configuration including validation options
 * @category Definers
 * @internal
 * @expandType BlueprintBaseFunctionConfig
 * @returns The validated function resource
 */
export function defineBaseFunction(
  functionConfig: BlueprintBaseFunctionConfig,
  options?: {skipValidation?: boolean; scopeType?: 'organization'},
): BlueprintBaseFunctionResource {
  const {name, displayName, src, timeout, memory, env, robotToken, project, runtime, lifecycle} = functionConfig

  const functionResource: BlueprintBaseFunctionResource = {
    type: 'sanity.function.document',
    name,
    src: src ?? `functions/${name}`,
    displayName,
    timeout,
    memory,
    env,
    robotToken: toReference(robotToken),
    runtime,
  }

  if (options?.scopeType !== 'organization' && project) functionResource.project = toReference(project)

  if (lifecycle) functionResource.lifecycle = toLifecycle(lifecycle)

  if (options?.skipValidation !== true) runValidation(functionResource, () => validateFunction(functionResource))

  return functionResource
}
