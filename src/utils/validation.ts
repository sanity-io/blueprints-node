import type {BlueprintError} from '../types/errors.js'

const errorsByTarget = new WeakMap<object, BlueprintError[]>()

/**
 * Runs a validator and records its errors against `target`, which is the object a definer returns.
 * `defineBlueprint` reports the errors of the resources in its `resources` list, so errors for a resource that never makes
 * it into a blueprint are not reported, and errors don't carry over from one blueprint to the next.
 * @param target The object the errors belong to, usually the resource a definer returns
 * @param validator A function that returns a list of validation errors
 * @internal
 */
export function runValidation(target: unknown, validator: () => BlueprintError[]): void {
  const errors = validator()
  if (errors.length === 0) return

  // there is nothing to attach the errors to, so report them right away
  if (typeof target !== 'object' || target === null) throw new Error(formatErrors(errors))

  errorsByTarget.set(target, [...(errorsByTarget.get(target) ?? []), ...errors])
}

/**
 * Gets the validation errors that were recorded against an object when a definer created it.
 * @param target The object the errors belong to, usually a resource
 * @returns The recorded errors, or an empty list
 * @internal
 */
export function getValidationErrors(target: unknown): BlueprintError[] {
  if (typeof target !== 'object' || target === null) return []
  return errorsByTarget.get(target) ?? []
}

/**
 * Formats a list of validation errors as an error message, one error per line.
 * @param errors The errors to format
 * @returns The error message
 * @internal
 */
export function formatErrors(errors: BlueprintError[]): string {
  return errors.map((err) => err.message).join('\n')
}

const REFERENCE_PREFIXES = ['$.resources.', '$.values.', '$.parameters.', '$.params.']

/**
 * Checks whether a value is a blueprint reference expression.
 *
 * Recognized prefixes: `$.resources.*`, `$.values.*`, `$.parameters.*`, `$.params.*`.
 * @param value The value to check
 * @returns `true` if the value matches a known reference prefix
 * @internal
 */
export function isReference(value: unknown): boolean {
  return typeof value === 'string' && REFERENCE_PREFIXES.some((prefix) => value.startsWith(prefix))
}

/**
 * Validates a string field on an object, optionally requiring it to be present and non-empty.
 * @param obj The object containing the field
 * @param field The field name
 * @param label The label used as the prefix of error messages
 * @param options Whether the field is required
 * @returns A list of validation errors
 * @internal
 */
export function validateStringField(obj: object, field: string, label: string, options: {required: boolean}): BlueprintError[] {
  const value: unknown = Reflect.get(obj, field)

  if (typeof value === 'undefined' || (options.required && !value)) {
    return options.required ? [{type: 'missing_parameter', message: `${label}.${field} is required`}] : []
  }
  if (typeof value !== 'string') {
    return [{type: 'invalid_type', message: `${label}.${field} must be a string`}]
  }
  return []
}
