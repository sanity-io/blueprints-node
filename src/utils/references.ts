import type {
  BlueprintProjectResourceLifecycle,
  BlueprintResourceLifecycle,
  BlueprintResourceLifecycleConfig,
  ResourceRef,
} from '../types/resources.js'

/**
 * Checks whether a value is a resource, or another object that names a resource by `type` and `name`.
 * @param value The value to check
 * @returns `true` if the value has a string `type` and `name`
 * @internal
 */
export function isResourceRef(value: unknown): value is ResourceRef {
  return (
    typeof value === 'object' &&
    value !== null &&
    'type' in value &&
    typeof value.type === 'string' &&
    'name' in value &&
    typeof value.name === 'string'
  )
}

/**
 * Turns a resource into a `$.resources.<name>` reference. Strings are returned as they are.
 *
 * Without an `attribute`, the reference resolves to the main identifier of the resource, such as the ID of a project, the
 * name of a dataset or the token of a robot token.
 * @param value A resource, or a string such as a reference or an ID
 * @param attribute The attribute of the resource to reference, for example `resourceId`
 * @returns The reference, or the value as it was
 * @internal
 */
export function toReference(value: string | ResourceRef, attribute?: string): string
export function toReference(value: string | ResourceRef | undefined, attribute?: string): string | undefined
export function toReference(value: string | ResourceRef | undefined, attribute?: string): string | undefined {
  if (!isResourceRef(value)) return value
  return attribute ? `$.resources.${value.name}.${attribute}` : `$.resources.${value.name}`
}

/**
 * Turns the resources in `lifecycle.dependsOn` into `$.resources.<name>` references.
 * @param lifecycle The lifecycle options that were passed to a definer
 * @returns The lifecycle of the resource
 * @internal
 */
export function toLifecycle(
  lifecycle: BlueprintResourceLifecycleConfig<BlueprintProjectResourceLifecycle>,
): BlueprintProjectResourceLifecycle
export function toLifecycle(lifecycle: BlueprintResourceLifecycleConfig): BlueprintResourceLifecycle
export function toLifecycle(
  lifecycle: BlueprintResourceLifecycleConfig<BlueprintProjectResourceLifecycle> | BlueprintResourceLifecycleConfig,
): BlueprintProjectResourceLifecycle | BlueprintResourceLifecycle {
  const {dependsOn, ...rest} = lifecycle
  if (dependsOn === undefined) return rest
  return {...rest, dependsOn: Array.isArray(dependsOn) ? dependsOn.map((dep) => toReference(dep)) : toReference(dependsOn)}
}
