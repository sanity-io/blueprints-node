import type {BlueprintError} from '../types/errors.js'
import {isReference} from '../utils/validation.js'
import {isContainedRelativePath} from './applications.js'
import {validateResource} from './resources.js'

/**
 * Validates that the given resource is a valid Dashboard configuration.
 * @param resource The Dashboard configuration resource
 * @hidden
 * @category Validation
 * @returns A list of validation errors
 */
export function validateDashboardConfig(resource: unknown): BlueprintError[] {
  if (!resource) return [{type: 'invalid_value', message: 'Dashboard config must be provided'}]
  if (typeof resource !== 'object') return [{type: 'invalid_type', message: 'Dashboard config must be an object'}]

  const errors: BlueprintError[] = validateResource(resource)

  if ('type' in resource && resource.type !== 'sanity.dashboard.config') {
    errors.push({type: 'invalid_value', message: 'Dashboard config type must be `sanity.dashboard.config`'})
  }

  if (!('root' in resource) || !resource.root) {
    errors.push({type: 'missing_parameter', message: 'Dashboard config root is required'})
  } else if (typeof resource.root !== 'string') {
    errors.push({type: 'invalid_type', message: 'Dashboard config root must be a string'})
  } else if (!isReference(resource.root) && !isContainedRelativePath(resource.root)) {
    errors.push({type: 'invalid_value', message: 'Dashboard config root must be a relative path within the blueprint directory'})
  }

  if (!('src' in resource) || !resource.src) {
    errors.push({type: 'missing_parameter', message: 'Dashboard config src is required'})
  } else if (typeof resource.src !== 'string') {
    errors.push({type: 'invalid_type', message: 'Dashboard config src must be a string'})
  } else if (!isReference(resource.src) && !isContainedRelativePath(resource.src)) {
    errors.push({type: 'invalid_value', message: 'Dashboard config src must be a relative path within the blueprint directory'})
  }

  return errors
}
