import {
  assertResource,
  type BlueprintCrossStackReferenceResource,
  type BlueprintCrossStackReferenceResourceConfig,
  type BlueprintResource,
} from '../index.js'

/**
 * Defines a generic resource to be managed in Blueprints.
 *
 * @remarks
 * This is useful if the resource type does not yet have a `define*` function.
 *
 * @example
 * ```ts
 * defineResource({
 *   name: 'my-resource',
 *   type: 'sanity.new.resource',
 * })
 * ```
 * @param resourceConfig The resource configuration
 * @category Definers
 * @expandType BlueprintResource
 * @internal
 */
export function defineResource(resourceConfig: Partial<BlueprintResource>): BlueprintResource {
  const resource = {
    ...resourceConfig,
  }

  assertResource(resource)

  return resource
}

/**
 * Creates a reference to a resource in another stack
 *
 * The reference is for options in the blueprint. To read the deployed ID or name of a resource in studio or app code, use
 * `resources` from `@sanity/blueprints/discovery`.
 * @param params The parameters for referencing the resource
 * @category Definers
 * @expandType BlueprintCrossStackReferenceResourceConfig
 * @internal
 */
export function referenceResource<Type extends string>({
  name,
  type,
  stack,
  localName,
}: BlueprintCrossStackReferenceResourceConfig<Type>): BlueprintCrossStackReferenceResource<Type> {
  const resource: BlueprintCrossStackReferenceResource<Type> = {
    type,
    name: localName || name,
    lifecycle: {
      ownershipAction: {
        type: 'reference' as const,
        stack,
        name,
      },
    },
  }

  assertResource(resource)

  return resource
}
