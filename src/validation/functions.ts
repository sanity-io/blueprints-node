import {
  type BlueprintDocumentFunctionResourceEvent,
  type BlueprintError,
  type BlueprintFunctionBaseResourceEvent,
  type BlueprintMediaLibraryFunctionResourceEvent,
  type FunctionRuntimes,
  VALID_RUNTIMES,
  validateResource,
} from '../index.js'
import {resolveDuration} from '../utils/parse-duration.js'
import {isReference} from '../utils/validation.js'

type BaseFunctionEventKey = keyof BlueprintFunctionBaseResourceEvent
const BASE_EVENT_KEYS = new Set<BaseFunctionEventKey>(['on', 'filter', 'projection', 'includeDrafts'])
type DocumentFunctionEventKey = keyof BlueprintDocumentFunctionResourceEvent
const DOCUMENT_EVENT_KEYS = new Set<DocumentFunctionEventKey>(['includeAllVersions', 'resource', ...BASE_EVENT_KEYS.values()])
type MediaLibraryFunctionEventKey = keyof BlueprintMediaLibraryFunctionResourceEvent
const MEDIA_LIBRARY_EVENT_KEYS = new Set<MediaLibraryFunctionEventKey>(['resource', ...BASE_EVENT_KEYS.values()])

const MINUTES = /^(\*(\/([1-5]?\d))?|([0-5]?\d)(-[0-5]?\d)?(\/([1-5]?\d))?)(,(\*(\/([1-5]?\d))?|([0-5]?\d)(-[0-5]?\d)?(\/([1-5]?\d))?))*$/
const HOURS =
  /^(\*(\/([1-9]|1\d|2[0-3]))?|([01]?\d|2[0-3])(-([01]?\d|2[0-3]))?(\/([1-9]|1\d|2[0-3]))?)(,(\*(\/([1-9]|1\d|2[0-3]))?|([01]?\d|2[0-3])(-([01]?\d|2[0-3]))?(\/([1-9]|1\d|2[0-3]))?))*$/
const DAY_OF_MONTH =
  /^(\*(\/([1-9]|[12]\d|3[01]))?|([1-9]|[12]\d|3[01])(-([1-9]|[12]\d|3[01]))?(\/([1-9]|[12]\d|3[01]))?)(,(\*(\/([1-9]|[12]\d|3[01]))?|([1-9]|[12]\d|3[01])(-([1-9]|[12]\d|3[01]))?(\/([1-9]|[12]\d|3[01]))?))*$/
const MONTH =
  /^(\*(\/([1-9]|1[0-2]))?|([1-9]|1[0-2]|JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)(-([1-9]|1[0-2]|JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC))?(\/([1-9]|1[0-2]))?)(,(\*(\/([1-9]|1[0-2]))?|([1-9]|1[0-2]|JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)(-([1-9]|1[0-2]|JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC))?(\/([1-9]|1[0-2]))?))*$/i
const DAY_OF_WEEK =
  /^(\*(\/([0-7]))?|([0-7]|SUN|MON|TUE|WED|THU|FRI|SAT)(-([0-7]|SUN|MON|TUE|WED|THU|FRI|SAT))?(\/([0-7]))?)(,(\*(\/([0-7]))?|([0-7]|SUN|MON|TUE|WED|THU|FRI|SAT)(-([0-7]|SUN|MON|TUE|WED|THU|FRI|SAT))?(\/([0-7]))?))*$/i

/**
 * Validates a document function resource configuration.
 * Checks that the function has a valid event configuration, correct type, and all required base properties.
 * @param functionResource The function resource to validate
 * @category Functions Types
 * @returns Array of validation errors, empty if valid
 */
export function validateDocumentFunction(functionResource: unknown): BlueprintError[] {
  if (!functionResource) return [{type: 'invalid_value', message: 'Function config must be provided'}]
  if (typeof functionResource !== 'object') return [{type: 'invalid_type', message: 'Function config must be an object'}]

  const errors: BlueprintError[] = validateFunction(functionResource)

  // event validation
  if ('event' in functionResource) {
    // `event` was specified, but event keys (aggregated in `maybeEvent`) were also specified at the top level. ambiguous and deprecated usage.
    const duplicateKeys = Array.from(DOCUMENT_EVENT_KEYS).filter((key) => key in functionResource)
    if (duplicateKeys.length > 0) {
      errors.push({
        type: 'invalid_property',
        message: `\`event\` properties should be specified under the \`event\` key - specifying them at the top level is deprecated. The following keys were specified at the top level: ${duplicateKeys.map((k) => `\`${k}\``).join(', ')}`,
      })
    } else {
      errors.push(...validateDocumentFunctionEvent(functionResource.event))
    }
  } else {
    errors.push(...validateDocumentFunctionEvent(functionResource))
  }

  if ('type' in functionResource && functionResource.type !== 'sanity.function.document') {
    errors.push({type: 'invalid_value', message: '`type` must be `sanity.function.document`'})
  }

  return errors
}

/**
 * Validates a media library asset function resource configuration.
 * Checks that the function has a valid event configuration with required resource, correct type, and all required base properties.
 * @param functionResource The function resource to validate
 * @category Functions Types
 * @returns Array of validation errors, empty if valid
 */
export function validateMediaLibraryAssetFunction(functionResource: unknown): BlueprintError[] {
  if (!functionResource) return [{type: 'invalid_value', message: 'Function config must be provided'}]
  if (typeof functionResource !== 'object') return [{type: 'invalid_type', message: 'Function config must be an object'}]

  const errors: BlueprintError[] = validateFunction(functionResource)

  if ('event' in functionResource) {
    errors.push(...validateMediaLibraryFunctionEvent(functionResource.event))
  } else {
    errors.push({type: 'missing_parameter', message: '`event` is required for a media library function'})
  }

  if ('type' in functionResource && functionResource.type !== 'sanity.function.media-library.asset') {
    errors.push({type: 'invalid_value', message: '`type` must be `sanity.function.media-library.asset`'})
  }

  return errors
}

/**
 * Validates base function resource properties.
 * Checks that required fields (name, type) are present and that optional fields have correct types.
 * @param functionResource The function resource to validate
 * @internal
 * @returns Array of validation errors, empty if valid
 */
export function validateFunction(functionResource: unknown): BlueprintError[] {
  if (!functionResource) return [{type: 'invalid_value', message: 'Function config must be provided'}]
  if (typeof functionResource !== 'object') return [{type: 'invalid_type', message: 'Function config must be an object'}]

  const errors: BlueprintError[] = validateResource(functionResource)

  if (!('name' in functionResource)) {
    errors.push({type: 'missing_parameter', message: '`name` is required'})
  } else if (typeof functionResource.name !== 'string') {
    errors.push({type: 'invalid_type', message: '`name` must be a string'})
  }

  if (!('type' in functionResource)) {
    errors.push({type: 'missing_parameter', message: '`type` is required'})
  } else if (typeof functionResource.type !== 'string') {
    errors.push({type: 'invalid_type', message: '`type` must be a string'})
  }

  // type validation
  if ('memory' in functionResource) {
    if (typeof functionResource.memory !== 'number' && typeof functionResource.memory !== 'undefined') {
      errors.push({type: 'invalid_type', message: '`memory` must be a number'})
    }
  }
  if ('timeout' in functionResource) {
    if (typeof functionResource.timeout !== 'number' && typeof functionResource.timeout !== 'undefined') {
      errors.push({type: 'invalid_type', message: '`timeout` must be a number'})
    }
  }

  if ('robotToken' in functionResource) {
    if (typeof functionResource.robotToken !== 'string' && typeof functionResource.robotToken !== 'undefined') {
      errors.push({type: 'invalid_type', message: '`robotToken` must be a string'})
    }
  }

  if ('runtime' in functionResource) {
    if (typeof functionResource.runtime !== 'undefined' && !VALID_RUNTIMES.includes(functionResource.runtime as FunctionRuntimes)) {
      errors.push({type: 'invalid_value', message: `\`runtime\` must be one of ${VALID_RUNTIMES.join(', ')}`})
    }
  }

  if ('env' in functionResource && typeof functionResource.env !== 'undefined') {
    if (typeof functionResource.env !== 'object' || functionResource.env === null) {
      errors.push({type: 'invalid_type', message: `\`env\` must be an object`})
    } else {
      for (const [key, value] of Object.entries(functionResource.env)) {
        if (typeof value !== 'string') {
          errors.push({type: 'invalid_type', message: `\`env[${key}]\` must be a string`})
        }
      }
    }
  }

  return errors
}

/**
 * Validates a document function event configuration.
 * Checks event trigger types, optional filter/projection, and optional dataset resource scoping.
 * @param event The event configuration to validate
 * @returns Array of validation errors, empty if valid
 */
function validateDocumentFunctionEvent(event: unknown): BlueprintError[] {
  if (!event) return [{type: 'invalid_value', message: 'Function event must be provided'}]
  if (typeof event !== 'object') return [{type: 'invalid_type', message: 'Function event must be an object'}]

  const cleanEvent = Object.fromEntries(
    Object.entries(event).filter(([key]) => DOCUMENT_EVENT_KEYS.has(key as DocumentFunctionEventKey)),
  ) as Partial<BlueprintDocumentFunctionResourceEvent>
  const errors: BlueprintError[] = []

  const fullEvent = {
    on: cleanEvent.on || ['publish'],
    ...cleanEvent,
  }
  if (!Array.isArray(fullEvent.on)) errors.push({type: 'invalid_type', message: '`event.on` must be an array'})
  if (fullEvent.resource) {
    errors.push(...validateFunctionEventResourceDataset(fullEvent))
  }
  return errors
}

function validateFunctionEventResourceDataset(event: unknown): BlueprintError[] {
  const errors: BlueprintError[] = []
  if (!event || typeof event !== 'object') return [{type: 'invalid_value', message: '`event` must be an object'}]
  // `resource` is optional for the event types that reach here (document and sync-tag-invalidate),
  // so there is nothing to validate when it is absent.
  if (!('resource' in event) || typeof event.resource === 'undefined') return []
  const resource = event.resource
  if (!resource || typeof resource !== 'object') return [{type: 'invalid_value', message: '`event.resource` must be an object'}]
  if (!('type' in resource) || !resource.type || resource.type !== 'dataset')
    errors.push({type: 'invalid_value', message: '`event.resource.type` must be "dataset"'})
  if (
    !('id' in resource) ||
    !resource.id ||
    typeof resource.id !== 'string' ||
    !(isReference(resource.id) || resource.id.split('.').length === 2)
  )
    errors.push({type: 'invalid_format', message: '`event.resource.id` must be in the format <projectId>.<datasetName>'})
  return errors
}
/**
 * Validates a media library function event configuration.
 * Checks event trigger types and ensures required media library resource is present.
 * @param event The event configuration to validate
 * @returns Array of validation errors, empty if valid
 */
function validateMediaLibraryFunctionEvent(event: unknown): BlueprintError[] {
  if (!event) return [{type: 'invalid_value', message: 'Function event must be provided'}]
  if (typeof event !== 'object') return [{type: 'invalid_type', message: 'Function event must be an object'}]

  const cleanEvent = Object.fromEntries(
    Object.entries(event).filter(([key]) => MEDIA_LIBRARY_EVENT_KEYS.has(key as MediaLibraryFunctionEventKey)),
  ) as BlueprintMediaLibraryFunctionResourceEvent
  const errors: BlueprintError[] = []

  const fullEvent = {
    on: cleanEvent.on || ['publish'],
    ...cleanEvent,
  }
  if (!Array.isArray(fullEvent.on)) errors.push({type: 'invalid_type', message: '`event.on` must be an array'})
  if (fullEvent.resource) {
    if (!fullEvent.resource.type || fullEvent.resource.type !== 'media-library')
      errors.push({type: 'invalid_value', message: '`event.resource.type` must be "media-library"'})
  } else {
    errors.push({type: 'missing_parameter', message: '`resource` is required for a media library function'})
  }
  return errors
}

/**
 * Validates a scheduled function resource configuration.
 * @hidden
 * @param functionResource The function resource to validate
 * @category Functions Types
 * @returns Array of validation errors, empty if valid
 */
export function validateScheduledFunction(functionResource: unknown): BlueprintError[] {
  if (!functionResource) return [{type: 'invalid_value', message: 'Function config must be provided'}]
  if (typeof functionResource !== 'object') return [{type: 'invalid_type', message: 'Function config must be an object'}]

  const errors: BlueprintError[] = []

  if ('event' in functionResource) {
    errors.push(...validateScheduledFunctionEvent(functionResource.event))
  } else {
    errors.push({type: 'missing_parameter', message: '`event` is required for a scheduled function'})
  }

  if ('type' in functionResource && functionResource.type !== 'sanity.function.cron') {
    errors.push({type: 'invalid_value', message: '`type` must be `sanity.function.cron`'})
  }

  if ('timezone' in functionResource) {
    errors.push(...validateScheduledFunctionTimezone(functionResource.timezone))
  }

  errors.push(...validateFunction(functionResource))

  return errors
}

/**
 * Validates a scheduled function event configuration.
 * @param event The event configuration to validate
 * @returns Array of validation errors, empty if valid
 */
function validateScheduledFunctionEvent(event: unknown): BlueprintError[] {
  if (!event) return [{type: 'invalid_value', message: 'Function event must be provided'}]
  if (typeof event !== 'object') return [{type: 'invalid_type', message: 'Function event must be an object'}]

  const errors: BlueprintError[] = []

  const hasExpression = 'expression' in event

  if (hasExpression) {
    // type is only in event of a durable so we can make the message a little cleaner
    const definer = 'type' in event ? 'defineDurableFunction' : 'defineScheduledFunction'

    errors.push({
      type: 'invalid_property',
      message: `Cannot specify \`expression\`. Use \`${definer}\` to convert this to explicit fields`,
    })
  }
  if (!('minute' in event)) {
    errors.push({
      type: 'missing_parameter',
      message: '`minute` must be provided',
    })
  } else if (typeof event.minute !== 'string') {
    errors.push({type: 'invalid_type', message: '`minute` must be a string'})
  } else if (!MINUTES.test(event.minute)) {
    errors.push({
      type: 'invalid_value',
      message: `Invalid minute field: "${event.minute}"

The minute field must be:
- A number from 0 to 59
- A range like 0-10
- A step value like */5
- A list like 0,15,30,45
`,
    })
  }
  if (!('hour' in event)) {
    errors.push({
      type: 'missing_parameter',
      message: '`hour` must be provided',
    })
  } else if (typeof event.hour !== 'string') {
    errors.push({type: 'invalid_type', message: '`hour` must be a string'})
  } else if (!HOURS.test(event.hour)) {
    errors.push({
      type: 'invalid_value',
      message: `Invalid hour field: "${event.hour}"

The hour field must be:
- A number from 0 to 23
- A range like 9-17
- A step value like */2
- A list like 0,6,12,18
`,
    })
  }
  if (!('dayOfMonth' in event)) {
    errors.push({
      type: 'missing_parameter',
      message: '`dayOfMonth` must be provided',
    })
  } else if (typeof event.dayOfMonth !== 'string') {
    errors.push({type: 'invalid_type', message: '`dayOfMonth` must be a string'})
  } else if (!DAY_OF_MONTH.test(event.dayOfMonth)) {
    errors.push({
      type: 'invalid_value',
      message: `Invalid dayOfMonth field: "${event.dayOfMonth}"

The day-of-month field must be:
- A number from 1 to 31
- A range like 1-15
- A step value like */2
- A list like 1,15,31
`,
    })
  }
  if (!('month' in event)) {
    errors.push({
      type: 'missing_parameter',
      message: '`month` must be provided',
    })
  } else if (typeof event.month !== 'string') {
    errors.push({type: 'invalid_type', message: '`month` must be a string'})
  } else if (!MONTH.test(event.month)) {
    errors.push({
      type: 'invalid_value',
      message: `Invalid month field: "${event.month}"

The month field must be:
- A number from 1 to 12
- A range like 1-6
- A step value like */2
- A list like 1,4,7,10
- A month name like JAN or OCT-DEC
`,
    })
  }
  if (!('dayOfWeek' in event)) {
    errors.push({
      type: 'missing_parameter',
      message: '`dayOfWeek` must be provided',
    })
  } else if (typeof event.dayOfWeek !== 'string') {
    errors.push({type: 'invalid_type', message: '`dayOfWeek` must be a string'})
  } else if (!DAY_OF_WEEK.test(event.dayOfWeek)) {
    errors.push({
      type: 'invalid_value',
      message: `Invalid dayOfWeek field: "${event.dayOfWeek}"

The day-of-week field must be:
- A number from 0 to 7
- Sunday can be specified using 0 or 7
- A range like MON-FRI
- A step value like */2
- A list like MON,WED,FRI
`,
    })
  }

  return errors
}

/**
 * Validates a scheduled function timezone configuration.
 * @param timezone The timezone to validate
 * @returns Array of validation errors, empty if valid
 */
function validateScheduledFunctionTimezone(timezone: unknown): BlueprintError[] {
  if (typeof timezone !== 'string') return [{type: 'invalid_type', message: 'Function timezone must be a string'}]

  const errors: BlueprintError[] = []

  try {
    Intl.DateTimeFormat(undefined, {timeZone: timezone})
  } catch {
    errors.push({
      type: 'invalid_value',
      message: '`timezone` must be a valid IANA timezone',
    })
  }

  return errors
}

/**
 * Validates a sync tag invalidate function resource configuration.
 * @param functionResource The function resource to validate
 * @hidden
 * @category Functions Types
 * @returns Array of validation errors, empty if valid
 */
export function validateSyncTagInvalidateFunction(functionResource: unknown): BlueprintError[] {
  if (!functionResource) return [{type: 'invalid_value', message: 'Function config must be provided'}]
  if (typeof functionResource !== 'object') return [{type: 'invalid_type', message: 'Function config must be an object'}]

  const errors: BlueprintError[] = []

  if ('type' in functionResource && functionResource.type !== 'sanity.function.sync-tag-invalidate') {
    errors.push({type: 'invalid_value', message: '`type` must be `sanity.function.sync-tag-invalidate`'})
  }

  if ('event' in functionResource) {
    errors.push(...validateFunctionEventResourceDataset(functionResource.event))
  }

  errors.push(...validateFunction(functionResource))

  return errors
}

/**
 * Validates a queue function resource configuration.
 * @param functionResource The function resource to validate
 * @alpha
 * @hidden
 * @category Functions Types
 * @returns Array of validation errors, empty if valid
 */
export function validateQueueFunction(functionResource: unknown): BlueprintError[] {
  if (!functionResource) return [{type: 'invalid_value', message: 'Function config must be provided'}]
  if (typeof functionResource !== 'object') return [{type: 'invalid_type', message: 'Function config must be an object'}]

  const errors: BlueprintError[] = []

  if ('type' in functionResource && functionResource.type !== 'sanity.function.queue') {
    errors.push({type: 'invalid_value', message: '`type` must be `sanity.function.queue`'})
  }

  if ('concurrency' in functionResource) {
    errors.push(...validateConcurrencyConfig(functionResource.concurrency))
  }

  if ('event' in functionResource && typeof functionResource.event !== 'undefined') {
    errors.push(...validateFunctionContentLakeEvent(functionResource.event))
  }

  if ('debounce' in functionResource) {
    errors.push(...validateDebounceConfig(functionResource.debounce))
  }

  if ('throttle' in functionResource) {
    errors.push(...validateThrottleConfig(functionResource.throttle))
  }

  if ('maxAttempts' in functionResource) {
    const maxAttemptsErrors = validatePositiveInteger('maxAttempts', functionResource.maxAttempts)
    errors.push(...maxAttemptsErrors)
    if (
      maxAttemptsErrors.length === 0 &&
      typeof functionResource.maxAttempts === 'number' &&
      functionResource.maxAttempts > MAX_QUEUE_ATTEMPTS
    ) {
      errors.push({type: 'invalid_value', message: `\`maxAttempts\` must be at most ${MAX_QUEUE_ATTEMPTS}`})
    }
  }

  errors.push(...validateFunction(functionResource))

  return errors
}

/**
 * Validates a function event configuration.
 * The event is a discriminated union keyed by `type`; validation is delegated to the
 * matching per-type event validator.
 * @param event The event configuration to validate
 * @returns Array of validation errors, empty if valid
 */
function validateFunctionContentLakeEvent(event: unknown): BlueprintError[] {
  if (!event || typeof event !== 'object') return [{type: 'invalid_type', message: '`event` must be an object'}]
  if (!('type' in event)) return [{type: 'missing_parameter', message: '`event.type` is required'}]

  switch (event.type) {
    case 'document':
      return validateDocumentFunctionEvent(event)
    case 'media-library':
      return validateMediaLibraryFunctionEvent(event)
    case 'sync-tag-invalidate':
      return validateFunctionEventResourceDataset(event)
    default:
      return [
        {
          type: 'invalid_value',
          message: '`event.type` must be either `document`, `sync-tag-invalidate`, or `media-library`',
        },
      ]
  }
}

/**
 * Validates an event function resource configuration.
 * @param functionResource The function resource to validate
 * @hidden
 * @category Functions Types
 * @returns Array of validation errors, empty if valid
 */

export function validatePubSubFunction(functionResource: unknown): BlueprintError[] {
  if (!functionResource) return [{type: 'invalid_value', message: 'Function config must be provided'}]
  if (typeof functionResource !== 'object') return [{type: 'invalid_type', message: 'Function config must be an object'}]

  const errors: BlueprintError[] = []

  if ('type' in functionResource && functionResource.type !== 'sanity.function.pubsub') {
    errors.push({type: 'invalid_value', message: '`type` must be `sanity.function.pubsub`'})
  }

  errors.push(...validateFunction(functionResource))

  return errors
}

/**
 * Validates a durable function resource configuration.
 * @param functionResource The function resource to validate
 * @hidden
 * @category Functions Types
 * @returns Array of validation errors, empty if valid
 */
export function validateDurableFunction(functionResource: unknown): BlueprintError[] {
  if (!functionResource) return [{type: 'invalid_value', message: 'Function config must be provided'}]
  if (typeof functionResource !== 'object') return [{type: 'invalid_type', message: 'Function config must be an object'}]

  const errors: BlueprintError[] = []

  if ('type' in functionResource && functionResource.type !== 'sanity.function.durable') {
    errors.push({type: 'invalid_value', message: '`type` must be `sanity.function.durable`'})
  }

  if ('durableTimeout' in functionResource && typeof functionResource.durableTimeout !== 'number') {
    errors.push({type: 'invalid_type', message: '`durableTimeout` must be a number'})
  }

  if ('durableTimeout' in functionResource && typeof functionResource.durableTimeout === 'number') {
    if (functionResource.durableTimeout < 60) {
      errors.push({type: 'invalid_value', message: '`durableTimeout` must be at least 60 seconds'})
    }
    if (functionResource.durableTimeout > 31_536_000) {
      errors.push({type: 'invalid_value', message: '`durableTimeout` must be at most a year'})
    }
  }

  if ('event' in functionResource) {
    const {event} = functionResource
    if (event && typeof event === 'object' && 'type' in event && event.type === 'schedule') {
      errors.push(...validateScheduledFunctionEvent(event))
      if ('timezone' in event) {
        errors.push(...validateScheduledFunctionTimezone(event.timezone))
      }
    } else {
      errors.push(...validateFunctionContentLakeEvent(event))
    }
  }

  errors.push(...validateFunction(functionResource))

  return errors
}

/**
 * Validates the `concurrency` config of a queue function.
 * @param concurrency The config to validate
 * @alpha
 * @hidden
 * @category Functions Types
 * @returns Array of validation errors, empty if valid
 */
export function validateConcurrencyConfig(concurrency: unknown): BlueprintError[] {
  if (concurrency === undefined || concurrency === null) {
    return [{type: 'invalid_value', message: '`concurrency` must be provided'}]
  }
  if (typeof concurrency !== 'object' || Array.isArray(concurrency)) {
    return [{type: 'invalid_type', message: '`concurrency` must be an object, e.g. `{limit: 5}`'}]
  }

  const errors: BlueprintError[] = []

  let limit: number | undefined
  if (!('limit' in concurrency)) {
    errors.push({type: 'missing_parameter', message: '`concurrency.limit` must be provided'})
  } else {
    const limitErrors = validatePositiveInteger('concurrency.limit', concurrency.limit)
    errors.push(...limitErrors)
    if (limitErrors.length === 0 && typeof concurrency.limit === 'number') {
      if (concurrency.limit > MAX_QUEUE_CONCURRENCY) {
        errors.push({type: 'invalid_value', message: `\`concurrency.limit\` must be at most ${MAX_QUEUE_CONCURRENCY}`})
      } else {
        limit = concurrency.limit
      }
    }
  }

  let fifo = false
  if ('fifo' in concurrency && concurrency.fifo !== undefined) {
    if (typeof concurrency.fifo === 'boolean') fifo = concurrency.fifo
    else errors.push({type: 'invalid_type', message: '`concurrency.fifo` must be a boolean'})
  }

  const hasKey = 'key' in concurrency && concurrency.key !== undefined
  if (hasKey) errors.push(...validateKeyPath(concurrency.key))

  // Same wording as the functions service, so the CLI and the API read the same.
  if (limit === 1 && !fifo) {
    errors.push({
      type: 'invalid_value',
      message:
        'A `concurrency` limit of 1 needs `fifo: true`. Use `concurrency: {limit: 1, fifo: true}` to process messages one at a time, in order, or a limit of at least 2',
    })
  } else if (limit !== undefined && limit > 1 && fifo && !hasKey) {
    errors.push({
      type: 'invalid_value',
      message:
        '`concurrency.fifo` with a limit above 1 needs a `key`, or messages are still processed one at a time. Add a `key`, or use a limit of 1',
    })
  }

  return errors
}

/**
 * Validates a debounce config.
 * @param debounce The config to validate
 * @alpha
 * @hidden
 * @category Functions Types
 * @returns Array of validation errors, empty if valid
 */
export function validateDebounceConfig(debounce: unknown): BlueprintError[] {
  if (debounce === undefined || debounce === null) {
    return [{type: 'invalid_value', message: 'Debounce config must be provided'}]
  }

  // A bare duration is shorthand for `{window: <duration>}`
  if (typeof debounce === 'string' || typeof debounce === 'number') {
    const resolved = resolveDuration('debounce', debounce)
    return resolved.seconds === undefined ? resolved.errors : validateDebounceConfig({window: resolved.seconds})
  }

  if (typeof debounce !== 'object') return [{type: 'invalid_type', message: 'Debounce config must be an object'}]

  const errors: BlueprintError[] = []

  // each window is only kept when it is individually valid, so the comparison below doesn't pile onto an existing error
  let window: number | undefined
  let maxWindow: number | undefined

  if (!('window' in debounce)) {
    errors.push({type: 'missing_parameter', message: '`window` must be provided'})
  }

  if ('window' in debounce) {
    const resolved = resolveDuration('window', debounce.window)
    errors.push(...resolved.errors)

    if (resolved.seconds !== undefined) {
      if (resolved.seconds < 1) {
        errors.push({type: 'invalid_value', message: '`window` must be greater than 1 second'})
      } else {
        window = resolved.seconds
      }
    }
  }

  if ('maxWindow' in debounce) {
    const resolved = resolveDuration('maxWindow', debounce.maxWindow)
    errors.push(...resolved.errors)

    if (resolved.seconds !== undefined) {
      if (resolved.seconds < 1) {
        errors.push({type: 'invalid_value', message: '`maxWindow` must be greater than 1 second'})
      } else {
        maxWindow = resolved.seconds
      }
    }
  }

  // `maxWindow` caps how far `window` can be extended from the first event, so it can't be shorter than `window`
  if (window !== undefined && maxWindow !== undefined && maxWindow < window) {
    errors.push({type: 'invalid_value', message: '`maxWindow` must be greater than or equal to `window`'})
  }

  if ('key' in debounce) {
    errors.push(...validateKeyPath(debounce.key))
  }

  return errors
}

/**
 * Validates a throttle config.
 * Only checks shape; rate and period ceilings are enforced by the functions service.
 * @param throttle The config to validate
 * @alpha
 * @hidden
 * @category Functions Types
 * @returns Array of validation errors, empty if valid
 */
export function validateThrottleConfig(throttle: unknown): BlueprintError[] {
  if (throttle === undefined || throttle === null) {
    return [{type: 'invalid_value', message: 'Throttle config must be provided'}]
  }

  if (typeof throttle !== 'object') return [{type: 'invalid_type', message: 'Throttle config must be an object'}]

  const errors: BlueprintError[] = []

  // `limit` is only kept when it is valid, so the `burst` comparison below doesn't pile onto an existing error
  let limit: number | undefined

  if (!('limit' in throttle)) {
    errors.push({type: 'missing_parameter', message: '`limit` must be provided'})
  } else {
    const limitErrors = validatePositiveInteger('limit', throttle.limit)
    errors.push(...limitErrors)
    if (limitErrors.length === 0 && typeof throttle.limit === 'number') limit = throttle.limit
  }

  if (!('period' in throttle)) {
    errors.push({type: 'missing_parameter', message: '`period` must be provided'})
  } else {
    const resolved = resolveDuration('period', throttle.period)
    errors.push(...resolved.errors)

    if (resolved.seconds !== undefined && (!Number.isInteger(resolved.seconds) || resolved.seconds < 1)) {
      errors.push({type: 'invalid_value', message: '`period` must be a whole number of seconds, at least 1'})
    }
  }

  if ('burst' in throttle) {
    const burstErrors = validatePositiveInteger('burst', throttle.burst)
    errors.push(...burstErrors)
    if (burstErrors.length === 0 && limit !== undefined && typeof throttle.burst === 'number' && throttle.burst > limit) {
      errors.push({type: 'invalid_value', message: '`burst` must be less than or equal to `limit`'})
    }
  }

  if ('key' in throttle) {
    errors.push(...validateKeyPath(throttle.key))
  }

  return errors
}

/**
 * Validates a whole number of at least 1, e.g. a count or a number of attempts.
 * @param field The name of the field being validated, used in error messages
 * @param value The value to validate
 * @returns Array of validation errors, empty if valid
 */
function validatePositiveInteger(field: string, value: unknown): BlueprintError[] {
  if (typeof value !== 'number') return [{type: 'invalid_type', message: `\`${field}\` must be a number`}]
  if (!Number.isInteger(value) || value < 1) return [{type: 'invalid_value', message: `\`${field}\` must be a whole number of at least 1`}]
  return []
}

/** The functions service's limit on how many times a queue message is delivered before it is moved to a Dead Letter Queue. */
const MAX_QUEUE_ATTEMPTS = 100

/** The functions service's limit on `concurrency.limit`, which follows SQS `MaximumConcurrency` (at most 1000). */
const MAX_QUEUE_CONCURRENCY = 1000

/**
 * Dotted path into the `{event, context}` envelope a queue feature reads its grouping key from, e.g. `event.data.documentId`.
 * Matches the functions service: each segment after the root is an ASCII JavaScript identifier.
 */
const KEY_PATH_PATTERN = /^(context|event)(\.[A-Za-z_$][\w$]*)+$/
const MAX_KEY_PATH_LENGTH = 256

/**
 * Validates the `key` of a concurrency, debounce or throttle config.
 * @param key The key to validate
 * @returns Array of validation errors, empty if valid
 */
function validateKeyPath(key: unknown): BlueprintError[] {
  if (typeof key !== 'string') return [{type: 'invalid_type', message: '`key` must be a string'}]
  if (key.length > MAX_KEY_PATH_LENGTH) {
    return [{type: 'invalid_value', message: `\`key\` must be at most ${MAX_KEY_PATH_LENGTH} characters`}]
  }
  if (!KEY_PATH_PATTERN.test(key)) {
    return [
      {type: 'invalid_format', message: '`key` must be a dotted path starting with `event.` or `context.`, e.g. `event.data.documentId`'},
    ]
  }
  return []
}

const FUNCTION_EVENT_TYPES = ['document', 'media-library', 'sync-tag-invalidate', 'schedule']

/**
 * Validates the configuration that is passed to `defineFunction`, before it is turned into a resource.
 * Checks that the trigger modes don't conflict: `sync` can't be combined with `event` or `queue`,
 * and `queue` can't be combined with a `schedule` event.
 * @param config The function configuration to validate
 * @hidden
 * @category Functions Types
 * @returns Array of validation errors, empty if valid
 */
export function validateFunctionConfig(config: unknown): BlueprintError[] {
  if (!config) return [{type: 'invalid_value', message: 'Function config must be provided'}]
  if (typeof config !== 'object') return [{type: 'invalid_type', message: 'Function config must be an object'}]

  const errors: BlueprintError[] = []
  const {sync, event, queue} = config as {sync?: unknown; event?: unknown; queue?: unknown}

  if (sync !== undefined && typeof sync !== 'boolean') {
    errors.push({type: 'invalid_type', message: '`sync` must be a boolean'})
  }

  if (sync === true && event !== undefined) {
    errors.push({
      type: 'invalid_value',
      message:
        '`sync` cannot be combined with `event`. Remove `sync` to trigger the function from an event, or remove `event` to invoke it synchronously.',
    })
  }
  if (sync === true && queue !== undefined) {
    errors.push({
      type: 'invalid_value',
      message:
        '`sync` cannot be combined with `queue`. Remove `sync` to queue invocations, or remove `queue` to invoke the function synchronously.',
    })
  }

  if (queue !== undefined && queue !== true && (typeof queue !== 'object' || queue === null)) {
    errors.push({type: 'invalid_type', message: '`queue` must be `true` or an object'})
  }

  if (event !== undefined) {
    if (typeof event !== 'object' || event === null) {
      errors.push({type: 'invalid_type', message: '`event` must be an object'})
    } else {
      const {type} = event as {type?: unknown}
      if (type === undefined) {
        errors.push({
          type: 'missing_parameter',
          message: `\`event.type\` is required, and must be one of ${FUNCTION_EVENT_TYPES.join(', ')}`,
        })
      } else if (typeof type !== 'string' || !FUNCTION_EVENT_TYPES.includes(type)) {
        errors.push({type: 'invalid_value', message: `\`event.type\` must be one of ${FUNCTION_EVENT_TYPES.join(', ')}`})
      } else if (type === 'schedule' && queue !== undefined) {
        errors.push({
          type: 'invalid_value',
          message:
            '`queue` cannot be combined with a `schedule` event. Remove `queue`, or use a `document`, `media-library` or `sync-tag-invalidate` event.',
        })
      }
    }
  }

  return errors
}
