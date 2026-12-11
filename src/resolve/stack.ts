import {env as processEnv} from 'node:process'
import {byName} from './by-name.js'
import {readBlueprint} from './load.js'
import type {BlueprintInfo, DeployedStack, LiveResource, ReadDeployedStackOptions, ReadStackOptions, StackInfo} from './types.js'

/**
 * The Blueprints API version {@link readStack} uses when none is configured
 * @category Resolve
 */
export const DEFAULT_BLUEPRINTS_API_VERSION = 'v2026-06-15'

const API_URLS: Record<string, string> = {
  production: 'https://api.sanity.io',
  staging: 'https://api.sanity.work',
}

/**
 * Read a local blueprint and its deployed Stack
 *
 * Adds each deployed resource's `externalId` and `live` values to the declared resource with the same type and name.
 *
 * @example
 * ```ts
 * import {readStack} from '@sanity/blueprints/resolve'
 *
 * const {values, resourcesByName} = await readStack({token: process.env.SANITY_AUTH_TOKEN})
 * values['production-dataset']?.['name'] // the deployed dataset's name
 * resourcesByName['my-function']?.externalId
 * ```
 * @throws When {@link readBlueprint} throws, or the Stack id or scope is unknown
 * @throws {@link StackReadError} when the API responds with an error status
 * @category Resolve
 */
export async function readStack(options: ReadStackOptions): Promise<StackInfo> {
  const blueprint = await readBlueprint(options)
  const {stackId, scopeType, scopeId} = blueprint

  if (!stackId || !scopeType || !scopeId) {
    throw new Error(
      `No Stack to read for ${blueprint.path}. Set a Stack id and a project or organization id in ` +
        '.sanity/blueprint.config.json, in defineBlueprint, or in the SANITY_BLUEPRINT_STACK_ID and ' +
        'SANITY_PROJECT_ID or SANITY_ORGANIZATION_ID environment variables.',
    )
  }

  const stack = await readDeployedStack({...options, stackId, scopeType, scopeId})
  return mergeDeployedStack(blueprint, stack)
}

/**
 * Lay a deployed Stack over a blueprint read with {@link readBlueprint}
 *
 * Adds each deployed resource's `externalId` and `live` values to the declared resource with the same type and name.
 * {@link readStack} returns the same result.
 *
 * @example
 * ```ts
 * const blueprint = await readBlueprint()
 * const stack = await myClient.request({url: `/blueprints/stacks/${blueprint.stackId}`})
 * const {values} = mergeDeployedStack(blueprint, stack)
 * ```
 * @internal
 * @private
 * @category Resolve
 */
export function mergeDeployedStack(blueprint: BlueprintInfo, stack: DeployedStack): StackInfo {
  const deployed = new Map(stack.resources.map((resource) => [`${resource.type}:${resource.name}`, resource]))

  const resources: LiveResource[] = blueprint.resources.map((resource) => {
    const match = deployed.get(`${resource.type}:${resource.name}`)
    if (!match) return resource
    return {
      ...resource,
      externalId: match.externalId ?? undefined,
      live: match.resolvedParameters ?? match.parameters,
    }
  })

  const values: StackInfo['values'] = {}
  for (const resource of resources) {
    if (resource.live) values[resource.name] = resource.live
  }

  return {...blueprint, stack, resources, resourcesByName: byName(resources), values}
}

/**
 * Thrown when the Blueprints API answers a Stack read with an error status
 *
 * A network failure rejects with the error from `fetch` instead.
 * @category Resolve
 */
export class StackReadError extends Error {
  override name = 'StackReadError'
  /** The Stack id that was read */
  stackId: string
  /** The HTTP status of the response */
  status: number
  /** The `errorCode` in the response body, when it has one */
  errorCode?: string

  constructor(stackId: string, status: number, message: string, errorCode?: string) {
    super(`Failed to read Stack ${stackId}: ${status} ${message}`)
    this.stackId = stackId
    this.status = status
    if (errorCode) this.errorCode = errorCode
  }
}

/**
 * Read a deployed Stack by its ids, without a local blueprint
 *
 * @example
 * ```ts
 * const stack = await readDeployedStack({stackId: 'ST-abc123', scopeType: 'project', scopeId: 'p1', token})
 * stack.resources // the deployed resources
 * ```
 * @throws {@link StackReadError} when the API responds with an error status
 * @internal
 * @private
 * @category Resolve
 */
export async function readDeployedStack(options: ReadDeployedStackOptions): Promise<DeployedStack> {
  const {stackId, scopeType, scopeId} = options
  const env = options.env === undefined ? processEnv : options.env
  const apiUrl = (options.apiUrl ?? apiUrlFromEnv(env)).replace(/\/$/, '')
  const apiVersion = options.apiVersion ?? env?.SANITY_BLUEPRINTS_API_VERSION ?? DEFAULT_BLUEPRINTS_API_VERSION
  const fetchFn = options.fetch ?? globalThis.fetch

  const response = await fetchFn(`${apiUrl}/${apiVersion}/blueprints/stacks/${stackId}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${options.token}`,
      'X-Sanity-Scope-Type': scopeType,
      'X-Sanity-Scope-Id': scopeId,
      'User-Agent': '@sanity/blueprints',
    },
  })
  if (!response.ok) {
    const {message, errorCode} = await errorBody(response)
    throw new StackReadError(stackId, response.status, message, errorCode)
  }

  return response.json()
}

function apiUrlFromEnv(env: NodeJS.ProcessEnv | null): string {
  const sanityEnv = env?.SANITY_INTERNAL_ENV?.toLowerCase()
  if (!sanityEnv) return API_URLS.production
  // a value that is not a known environment is the origin itself
  return API_URLS[sanityEnv] ?? sanityEnv
}

async function errorBody(response: Response): Promise<{message: string; errorCode?: string}> {
  try {
    const body: {message?: unknown; errorCode?: unknown} = await response.json()
    const errorCode = typeof body.errorCode === 'string' ? body.errorCode : undefined
    const message = typeof body.message === 'string' ? body.message : response.statusText
    return errorCode ? {message, errorCode} : {message}
  } catch {
    // the body was not JSON
  }
  return {message: response.statusText}
}
