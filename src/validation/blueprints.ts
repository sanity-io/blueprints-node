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
    else if (Array.isArray(resources)) {
      errors.push(...validateResourceList(resources), ...validateResourceNames(resources), ...validateResourceReferences(resources))
    }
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
  const name = resourceName(resource)
  return name === undefined ? `\`resources[${index}]\`` : `\`${name}\``
}

/**
 * Names identify resources in a blueprint, and `$.resources.<name>` references resolve by name.
 * @param resources The resources of the blueprint
 * @returns An error for each name that more than one resource has
 */
function validateResourceNames(resources: unknown[]): BlueprintError[] {
  const seen = new Set<string>()
  const duplicates = new Set<string>()
  for (const resource of resources) {
    const name = resourceName(resource)
    if (name === undefined) continue
    if (seen.has(name)) duplicates.add(name)
    else seen.add(name)
  }

  return Array.from(duplicates, (name) => ({type: 'invalid_value', message: `More than one resource is named \`${name}\``}))
}

/**
 * Checks the `$.resources.<name>` references in each resource, the same way the Blueprints API does when it deploys:
 * every reference has to point at a resource in the blueprint. References in project options, such as `project`, also
 * have to point at a project.
 * @param resources The resources of the blueprint
 * @returns A list of validation errors
 */
function validateResourceReferences(resources: unknown[]): BlueprintError[] {
  const typesByName = new Map<string, unknown>()
  for (const resource of resources) {
    const name = resourceName(resource)
    if (name !== undefined && !typesByName.has(name)) typesByName.set(name, resourceTypeOf(resource))
  }

  return resources.flatMap((resource, index) => {
    const label = resourceLabel(resource, index)
    const errors: BlueprintError[] = []

    for (const reference of findResourceReferences(resource)) {
      const name = referencedName(reference)
      if (!typesByName.has(name)) {
        errors.push({type: 'missing_resource', message: `${label}: \`${reference}\` refers to \`${name}\`, which is not in the blueprint`})
      }
    }

    for (const reference of findProjectReferences(resource)) {
      const name = referencedName(reference)
      const type = typesByName.get(name)
      if (typesByName.has(name) && type !== 'sanity.project') {
        errors.push({
          type: 'invalid_reference',
          message: `${label}: \`${reference}\` refers to \`${name}\`, which is a \`${type}\`, not a project`,
        })
      }
    }

    return errors
  })
}

const RESOURCES_PREFIX = '$.resources.'

function referencedName(reference: string): string {
  return reference.slice(RESOURCES_PREFIX.length).split('.')[0]
}

/** Every string in the resource that is a `$.resources.` reference */
function findResourceReferences(value: unknown): string[] {
  if (typeof value === 'string') return value.startsWith(RESOURCES_PREFIX) ? [value] : []
  if (Array.isArray(value)) return value.flatMap(findResourceReferences)
  if (typeof value === 'object' && value !== null) return Object.values(value).flatMap(findResourceReferences)
  return []
}

/**
 * The `$.resources.<name>` references without an attribute in the options that hold a project ID. Without an attribute, a
 * reference resolves to the main identifier of the resource, which is only a project ID for a project.
 */
function findProjectReferences(resource: unknown): string[] {
  if (typeof resource !== 'object' || resource === null) return []

  const scopes: unknown[] = [resource]
  if ('memberships' in resource && Array.isArray(resource.memberships)) scopes.push(...resource.memberships)

  const references: unknown[] = []
  if ('project' in resource) references.push(resource.project)
  for (const scope of scopes) {
    if (
      typeof scope === 'object' &&
      scope !== null &&
      'resourceType' in scope &&
      scope.resourceType === 'project' &&
      'resourceId' in scope
    ) {
      references.push(scope.resourceId)
    }
  }

  return references.filter(
    (reference): reference is string =>
      typeof reference === 'string' && reference.startsWith(RESOURCES_PREFIX) && !reference.slice(RESOURCES_PREFIX.length).includes('.'),
  )
}

function resourceTypeOf(resource: unknown): unknown {
  return typeof resource === 'object' && resource !== null && 'type' in resource ? resource.type : undefined
}

function resourceName(resource: unknown): string | undefined {
  if (typeof resource !== 'object' || resource === null || !('name' in resource)) return undefined
  return typeof resource.name === 'string' && resource.name ? resource.name : undefined
}
