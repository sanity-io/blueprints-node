import type {BlueprintError} from '../index.js'
import {getValidationErrors} from '../utils/validation.js'

/**
 * Validates that the given input is a valid Blueprint
 * @param blueprintConfig The blueprint configuration to be validated
 * @category Validation
 * @returns A list of validation errors
 */
export function validateBlueprint(blueprintConfig: unknown): BlueprintError[] {
  if (!blueprintConfig) return [{type: 'invalid_value', message: 'blueprint config must be provided'}]
  if (typeof blueprintConfig !== 'object') return [{type: 'invalid_type', message: 'blueprint config must be an object'}]

  const errors: BlueprintError[] = []

  if ('resources' in blueprintConfig) {
    const {resources} = blueprintConfig

    if (resources && !Array.isArray(resources)) errors.push({type: 'invalid_format', message: '`resources` must be an array'})
    else if (Array.isArray(resources)) errors.push(...validateResourceList(resources))
  }

  return errors
}

/**
 * Collects the errors that the definers recorded for each resource, prefixed with the name of the resource they belong to.
 * @param resources The resources of the blueprint
 * @returns A list of validation errors
 */
function validateResourceList(resources: unknown[]): BlueprintError[] {
  return resources.flatMap((resource, index) => {
    const label = resourceLabel(resource, index)
    return getValidationErrors(resource).map((error) => ({...error, message: `${label}: ${error.message}`}))
  })
}

function resourceLabel(resource: unknown, index: number): string {
  if (typeof resource === 'object' && resource !== null && 'name' in resource && typeof resource.name === 'string' && resource.name) {
    return `\`${resource.name}\``
  }
  return `\`resources[${index}]\``
}
