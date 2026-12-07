import type {BlueprintResource, BlueprintResourceLifecycleConfig, ResourceRef} from '../../index.js'
import type {
  BlueprintDocumentFunctionConfigEvent,
  BlueprintDocumentFunctionResourceEvent,
  BlueprintFunctionContentLakeEventConfig,
  BlueprintFunctionResourceContentLakeEvent,
  BlueprintMediaLibraryFunctionResourceEvent,
  BlueprintScheduledFunctionConfigEvent,
  BlueprintScheduledFunctionResourceEvent,
  BlueprintSyncTagInvalidateFunctionConfigEvent,
  BlueprintSyncTagInvalidateFunctionResourceEvent,
} from './event.js'
import type {IanaTimezone} from './timezone.js'

export * from './event.js'
export * from './timezone.js'

/**
 * Supported Function runtimes
 * @category Functions Types
 */
export const VALID_RUNTIMES = ['node', 'nodejs22.x', 'nodejs24.x', 'nodejs26.x'] as const
/**
 * Supported function runtimes
 * @category Functions Types
 */
export type FunctionRuntimes = (typeof VALID_RUNTIMES)[number]

// --- Function Resource (Output) Types: `define*Function` method return types ---

/**
 * Base function resource with common properties for all function types
 * @category Functions Types
 */
interface BlueprintCommonFunctionResource extends BlueprintResource {
  /** Human-readable display name for the function */
  displayName?: string
  /** Path to the function source code */
  src: string
  /** Execution timeout in seconds */
  timeout?: number
  /** Memory allocation in gigabytes */
  memory?: number
  /** Environment variables provided to the function. A value can reference another resource, made with {@link reference}. */
  env?: Record<string, string>
  /** Token provided during function invocation */
  robotToken?: string

  /**
   * The runtime environment for the function (currently only Node.js is supported)
   * @defaultValue 'nodejs26.x'
   */
  runtime?: FunctionRuntimes
}

/**
 * Configuration used for Queue function types.
 * @category Functions Types
 * @alpha
 * @hidden
 */
interface QueueConfig {
  /**
   * How many messages run at once, and whether they run in order.
   * @defaultValue `{limit: 2, fifo: false}`
   */
  concurrency?: ConcurrencyConfig
  /**
   * Debounce configuration, with any durations already resolved to seconds.
   * Definers accept the wider {@link DebounceInput} and parse it into this shape.
   */
  debounce?: DebounceConfig
}

/**
 * How many messages a Queue function runs at once, and if they are processed in order.
 *
 * - `{limit: 1, fifo: true}` processes messages one at a time, in order.
 * - `{limit: 5, fifo: true, key: 'event.data.documentId'}` keeps messages with the same key in order,
 *   while up to 5 keys run at once, so one busy key doesn't delay the others.
 * - `{limit: 5}` processes up to 5 messages at once, with no order guarantees.
 *
 * A `limit` of 1 needs `fifo: true`, and `fifo` with a `limit` above 1 needs a `key`.
 *
 * Changing `fifo` on a deployed function replaces its queue, and messages still waiting in the old queue are lost.
 * @category Functions Types
 * @alpha
 * @hidden
 */
export interface ConcurrencyConfig {
  /**
   * Maximum number of messages processed at once, from 1 to 1000.
   * A limit of 1 needs `fifo: true`.
   */
  limit: number
  /**
   * Process messages in order: one at a time with a `limit` of 1, or in order per `key` with a higher limit.
   * Changing this on a deployed function replaces its queue, and messages still waiting in the old queue are lost.
   * @defaultValue `false`
   */
  fifo?: boolean
  /**
   * Dotted path into `{event, context}`, e.g. `event.data.documentId`; messages with the same value are processed in order.
   * Required when `fifo` is `true` and `limit` is above 1.
   */
  key?: string
}

/**
 * Configuration used when throttling Queue function types.
 * Starts at most `limit` messages per `period`; messages over the rate stay queued and are delivered late, not dropped.
 * @category Functions Types
 * @alpha
 * @hidden
 */
export interface ThrottleConfig {
  /**
   * Maximum number of messages started per `period`
   */
  limit: number
  /**
   * Length of the throttle period in seconds
   */
  period: number
  /**
   * Number of messages an idle queue may release at once before pacing resumes.
   * Must not be greater than `limit`.
   */
  burst?: number
  /**
   * Dotted path into `{event, context}`, e.g. `event.data.tenantId`; each distinct value is throttled in its own bucket.
   * When omitted, the whole function is throttled as one bucket.
   */
  key?: string
}

/**
 * Throttle configuration as accepted by a function definer, before durations are parsed.
 * @category Functions Types
 * @alpha
 * @hidden
 */
export interface ThrottleConfigInput extends Omit<ThrottleConfig, 'period'> {
  /**
   * Length of the throttle period.
   * A number is read as seconds, a string is parsed as a duration, e.g. `'1 minute'`.
   */
  period: string | number
}

/**
 * Configuration used when debouncing Queue or Workflow function types.
 * @category Functions Types
 * @alpha
 * @hidden
 */
export interface DebounceConfig {
  /**
   * Debounce window in seconds
   */
  window: number
  /**
   * Maximum time in seconds to extend a debounce window from the first event
   */
  maxWindow?: number
  /**
   * Dotted path into `{event, context}` used to group debounced events, e.g. `event.data.documentId`
   */
  key?: string
}

/**
 * Debounce configuration as accepted by a function definer, before durations are parsed.
 * @category Functions Types
 * @alpha
 * @hidden
 */
export interface DebounceConfigInput extends Omit<DebounceConfig, 'window' | 'maxWindow'> {
  /**
   * Debounce window
   * A number is read as  seconds, a string is parsed as a duration, e.g. `'5 minutes'`.
   */
  window: string | number
  /**
   * Maximum time to extend a debounce window from the first event.
   * Must be greater than or equal to `window`.
   * A number is read as seconds, a string is parsed as a duration, e.g. `'1 hour'`.
   */
  maxWindow?: string | number
}

/**
 * Debounce configuration accepted by a function definer, either as a bare duration
 * used as the window, or as a full config.
 * @category Functions Types
 * @alpha
 * @hidden
 */
export type DebounceInput = string | number | DebounceConfigInput

/**
 * Base function resource with common properties for all function types that can belong to projects.
 * @category Functions Types
 */
export interface BlueprintBaseFunctionResource extends BlueprintCommonFunctionResource {
  /**
   * The project ID of the project that contains your function.
   *
   * The `project` attribute must be defined if your blueprint is scoped to an organization. */
  project?: string
}

/**
 * A function resource triggered by document events in Sanity datasets
 * @category Functions Types
 */
export interface BlueprintDocumentFunctionResource extends BlueprintBaseFunctionResource {
  type: 'sanity.function.document'
  /** Event configuration specifying when and how the function is triggered */
  event: BlueprintDocumentFunctionResourceEvent
}

/**
 * A function resource triggered by media library asset events
 * @category Functions Types
 */
export interface BlueprintMediaLibraryAssetFunctionResource extends BlueprintBaseFunctionResource {
  type: 'sanity.function.media-library.asset'
  /** Event configuration specifying when and how the function is triggered */
  event: BlueprintMediaLibraryFunctionResourceEvent
}

/**
 * A function resource triggered by scheduled events
 * @category Functions Types
 */
export interface BlueprintScheduledFunctionResource extends BlueprintCommonFunctionResource {
  type: 'sanity.function.cron'
  event: BlueprintScheduledFunctionResourceEvent
  timezone?: IanaTimezone
}

/**
 * A function resource triggered by sync tag invalidate events
 * @category Functions Types
 */
export interface BlueprintSyncTagInvalidateFunctionResource extends BlueprintBaseFunctionResource {
  type: 'sanity.function.sync-tag-invalidate'
  event?: BlueprintSyncTagInvalidateFunctionResourceEvent
}

/**
 * A function resource triggered by sync tag invalidate events
 * @category Functions Types
 * @alpha
 * @hidden
 */
export interface BlueprintQueueFunctionResource extends BlueprintBaseFunctionResource, QueueConfig {
  type: 'sanity.function.queue'
  /** Optional Content Lake event source that triggers the function */
  event?: BlueprintFunctionResourceContentLakeEvent
  /**
   * Total delivery attempts per message, at most 100: `1` delivers once and never retries, `3` delivers once and retries twice.
   * Messages that use up their attempts are moved to a Dead Letter Queue.
   * @defaultValue `3`, applied by the functions service when omitted
   */
  maxAttempts?: number
  /**
   * Throttle configuration, with `period` already resolved to seconds.
   * Definers accept the wider {@link ThrottleConfigInput} and parse it into this shape.
   */
  throttle?: ThrottleConfig
}

/**
 * A function resource triggered by another function
 * @category Functions Types
 */
export interface BlueprintPubSubFunctionResource extends BlueprintBaseFunctionResource {
  type: 'sanity.function.pubsub'
}

/**
 * A durable, step-based function.
 *
 * Deploying Durable Functions via Blueprints is experimental.
 * @beta
 * @category Functions Types
 */
export interface BlueprintDurableFunctionResource extends BlueprintBaseFunctionResource {
  type: 'sanity.function.durable'
  event?: BlueprintFunctionResourceContentLakeEvent
  /**
   * Total durable execution timeout in seconds.
   */
  durableTimeout?: number
}

// --- Function Config (Input) Types: : `define*Function` method parameter types ---

/**
 * Options that every function definer accepts, where a reference to another resource can also be the resource itself.
 * @category Functions Types
 */
interface FunctionReferenceConfig {
  /**
   * Token provided during function invocation: a robot token resource from {@link defineRobotToken} or
   * {@link referenceRobotToken}, or a `$.resources.<name>` reference
   */
  robotToken?: string | ResourceRef<'sanity.access.robot'>
  /** How deploys and destroys treat the resource, and which resources it depends on */
  lifecycle?: BlueprintResourceLifecycleConfig
}

/**
 * Options that the definers of functions that belong to a project accept.
 * @category Functions Types
 */
interface ProjectFunctionReferenceConfig extends FunctionReferenceConfig {
  /**
   * The project that contains the function: a project resource from {@link defineProject} or {@link referenceProject}, or
   * a project ID.
   *
   * The `project` attribute must be defined if your blueprint is scoped to an organization.
   */
  project?: string | ResourceRef<'sanity.project'>
}

/**
 * Configuration for defining a base function.
 * @internal
 * @category Functions Types
 * @interface
 */
export type BlueprintBaseFunctionConfig = Omit<BlueprintBaseFunctionResource, 'type' | 'src' | 'project' | 'robotToken' | 'lifecycle'> &
  ProjectFunctionReferenceConfig & {
    /**
     * Path to the function source code
     * @defaultValue `functions/${name}`
     */
    src?: string
  }

/**
 * Configuration for defining a document function.
 * @public
 * @category Functions Types
 * @interface
 */
export type BlueprintDocumentFunctionConfig = Omit<
  BlueprintDocumentFunctionResource,
  'type' | 'src' | 'event' | 'project' | 'robotToken' | 'lifecycle'
> &
  ProjectFunctionReferenceConfig & {
    /**
     * Path to the function source code
     * @defaultValue `functions/${name}`
     */
    src?: string
    /**
     * Event configuration specifying when and how the function is triggered
     * @defaultValue `{on: ['publish']}`
     */
    event?: BlueprintDocumentFunctionConfigEvent
  }

/**
 * Configuration for defining a media library asset function.
 * @public
 * @category Functions Types
 * @interface
 */
export type BlueprintMediaLibraryAssetFunctionConfig = Omit<
  BlueprintMediaLibraryAssetFunctionResource,
  'type' | 'src' | 'project' | 'robotToken' | 'lifecycle'
> &
  ProjectFunctionReferenceConfig & {
    /**
     * Path to the function source code
     * @defaultValue `functions/${name}`
     */
    src?: string
  }

/**
 * Configuration for defining a scheduled function.
 * @public
 * @category Functions Types
 * @interface
 */
export type BlueprintScheduledFunctionConfig = Omit<
  BlueprintScheduledFunctionResource,
  'type' | 'src' | 'event' | 'robotToken' | 'lifecycle'
> &
  FunctionReferenceConfig & {
    /**
     * Path to the function source code
     * @defaultValue `functions/${name}`
     */
    src?: string
    /**
     * Event configuration specifying when the function is triggered
     */
    event: BlueprintScheduledFunctionConfigEvent
  }

/**
 * Configuration for defining a sync tag invalidate function.
 * @public
 * @category Functions Types
 * @interface
 */
export type BlueprintSyncTagInvalidateFunctionConfig = Omit<
  BlueprintSyncTagInvalidateFunctionResource,
  'type' | 'src' | 'event' | 'project' | 'robotToken' | 'lifecycle'
> &
  ProjectFunctionReferenceConfig & {
    /**
     * Path to the function source code
     * @defaultValue `functions/${name}`
     */
    src?: string
    /** Optional dataset scoping for the function */
    event?: BlueprintSyncTagInvalidateFunctionConfigEvent
  }

/**
 * Configuration for defining a queue function.
 * @public
 * @alpha
 * @hidden
 * @category Functions Types
 * @interface
 */
export type BlueprintQueueFunctionConfig = Omit<
  BlueprintQueueFunctionResource,
  'type' | 'src' | 'event' | 'debounce' | 'throttle' | 'project' | 'robotToken' | 'lifecycle'
> &
  ProjectFunctionReferenceConfig & {
    /**
     * Path to the function source code
     * @defaultValue `functions/${name}`
     */
    src?: string

    /** Optional event configuration that triggers the queue function */
    event?: BlueprintFunctionContentLakeEventConfig

    /** Optional debounce configuration, as a duration or a full config */
    debounce?: DebounceInput

    /** Optional throttle configuration */
    throttle?: ThrottleConfigInput
  }

/**
 * Configuration for defining an event function.
 * @public
 * @category Functions Types
 * @interface
 */
export type BlueprintPubSubFunctionConfig = Omit<BlueprintPubSubFunctionResource, 'type' | 'src' | 'project' | 'robotToken' | 'lifecycle'> &
  ProjectFunctionReferenceConfig & {
    /**
     * Path to the function source code
     * @defaultValue `functions/${name}`
     */
    src?: string
  }

/**
 * Configuration for defining a durable function.
 * @public
 * @beta
 * @category Functions Types
 * @interface
 */
export type BlueprintDurableConfig = Omit<
  BlueprintDurableFunctionResource,
  'type' | 'src' | 'event' | 'durableTimeout' | 'project' | 'robotToken' | 'lifecycle'
> &
  ProjectFunctionReferenceConfig & {
    /**
     * Path to the function source code
     * @defaultValue `functions/${name}`
     */
    src?: string
    /**
     * Trigger configuration
     */
    event?: BlueprintFunctionContentLakeEventConfig
    /**
     * Total durable execution timeout in seconds.
     * @defaultValue 86_400 (24 hours)
     */
    durableTimeout?: string | number
  }

// --- Unified `defineFunction` types ---

/**
 * Queue behaviour for a function: how many messages run at once, and how they are debounced, throttled and retried.
 * @category Functions Types
 */
export interface BlueprintFunctionQueueConfig {
  /**
   * How many messages run at once.
   * A number is shorthand for `{limit: <number>}`; use the full config to also process messages in order.
   * @defaultValue `{limit: 2, fifo: false}`
   */
  concurrency?: number | ConcurrencyConfig
  /** Debounce configuration, as a duration or a full config */
  debounce?: DebounceInput
  /** Throttle configuration */
  throttle?: ThrottleConfigInput
  /**
   * Total delivery attempts per message, at most 100.
   * @defaultValue `3`
   */
  maxAttempts?: number
}

/**
 * Event that triggers a function when a document in a dataset changes.
 * @category Functions Types
 */
export type BlueprintFunctionDocumentEvent = {type: 'document'} & BlueprintDocumentFunctionConfigEvent

/**
 * Event that triggers a function when an asset in a media library changes.
 * @category Functions Types
 */
export type BlueprintFunctionMediaLibraryEvent = {type: 'media-library'} & BlueprintMediaLibraryFunctionResourceEvent

/**
 * Event that triggers a function when sync tags are invalidated.
 * @category Functions Types
 */
export type BlueprintFunctionSyncTagInvalidateEvent = {type: 'sync-tag-invalidate'} & BlueprintSyncTagInvalidateFunctionConfigEvent

/**
 * Event that triggers a function on a schedule, given as a cron expression, natural language, or explicit cron fields.
 * Scheduled functions belong to the organization, so they don't take a `project`.
 * @category Functions Types
 */
export type BlueprintFunctionScheduleEvent = {
  type: 'schedule'
  /** IANA timezone that the schedule runs in */
  timezone?: IanaTimezone
} & BlueprintScheduledFunctionConfigEvent

/**
 * The events that can trigger a function, keyed by `type`.
 * @category Functions Types
 */
export type BlueprintFunctionEvent =
  | BlueprintFunctionDocumentEvent
  | BlueprintFunctionMediaLibraryEvent
  | BlueprintFunctionSyncTagInvalidateEvent
  | BlueprintFunctionScheduleEvent

/**
 * Configuration for defining a function with {@link defineFunction}.
 *
 * A function has at most one trigger mode: direct invoke (the default), `sync: true`, or an `event`.
 * `sync` can't be combined with `event` or `queue`. `queue` works with direct and event-triggered functions,
 * but not with `schedule` events.
 * @public
 * @category Functions Types
 */
export type BlueprintFunctionConfig = BlueprintBaseFunctionConfig &
  (
    | {
        /** Invoke the function synchronously */
        sync: true
        event?: undefined
        queue?: undefined
      }
    | {
        /** Invoke the function synchronously. Can't be combined with `event` or `queue`. */
        sync?: false
        /** What triggers the function. When omitted, the function is invoked directly. */
        event?: BlueprintFunctionEvent
        /** Run triggered messages through a queue */
        queue?: BlueprintFunctionQueueConfig
      }
  )

/**
 * A resource made by {@link defineFunction}, whose `type` depends on the trigger.
 * @category Functions Types
 */
export type BlueprintFunctionResource =
  | BlueprintDocumentFunctionResource
  | BlueprintMediaLibraryAssetFunctionResource
  | BlueprintSyncTagInvalidateFunctionResource
  | BlueprintScheduledFunctionResource
  | BlueprintPubSubFunctionResource
  | BlueprintQueueFunctionResource
