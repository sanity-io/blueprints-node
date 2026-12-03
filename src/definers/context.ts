import {
  type BlueprintContextKnowledgeBaseConfig,
  type BlueprintContextKnowledgeBaseResource,
  type BlueprintContextMcpEndpointConfig,
  type BlueprintContextMcpEndpointResource,
  type ContextMcpEndpointSource,
  validateContextKnowledgeBase,
  validateContextMcpEndpoint,
} from '../index.js'
import {toLifecycle, toReference} from '../utils/references.js'
import {runValidation} from '../utils/validation.js'

/**
 * Defines a Context knowledge base.
 *
 * Deploying Context via Blueprints is experimental. This feature is stabilizing but may still be subject to breaking changes.
 *
 * @remarks
 * The blueprint must be scoped to an organization. A new knowledge base has no sources. Add sources in the Context API
 * or the dashboard.
 *
 * The default deletion policy is `retain`. If the stack is destroyed, the knowledge base is detached and not deleted. If
 * the resource is removed from the blueprint, the deploy fails. To remove the resource, first deploy it with one of these
 * `lifecycle` values:
 * - `{ownershipAction: {type: 'detach'}}` keeps the knowledge base.
 * - `{deletionPolicy: 'allow'}` deletes the knowledge base.
 *
 * @example
 * ```ts
 * defineContextKnowledgeBase({
 *   name: 'product-docs',
 *   title: 'Product docs',
 *   description: 'Everything about the product',
 * })
 * ```
 *
 * @example Detach before removal
 * ```ts
 * defineContextKnowledgeBase({
 *   name: 'product-docs',
 *   title: 'Product docs',
 *   description: 'Everything about the product',
 *   lifecycle: {ownershipAction: {type: 'detach'}},
 * })
 * ```
 * @param parameters The knowledge base configuration
 * @public
 * @beta
 * @category Definers
 * @expandType BlueprintContextKnowledgeBaseConfig
 * @returns The knowledge base resource
 */
export function defineContextKnowledgeBase(parameters: BlueprintContextKnowledgeBaseConfig): BlueprintContextKnowledgeBaseResource {
  const {lifecycle, ...rest} = parameters

  const knowledgeBaseResource: BlueprintContextKnowledgeBaseResource = {
    ...rest,
    type: 'sanity.context.knowledge-base',
  }
  if (lifecycle) knowledgeBaseResource.lifecycle = toLifecycle(lifecycle)

  runValidation(knowledgeBaseResource, () => validateContextKnowledgeBase(knowledgeBaseResource))

  return knowledgeBaseResource
}

/**
 * Defines a Context MCP endpoint that agents connect to.
 *
 * Deploying Context via Blueprints is experimental. This feature is stabilizing but may still be subject to breaking changes.
 *
 * @remarks
 * The blueprint must be scoped to an organization.
 *
 * @example
 * ```ts
 * defineContextMcpEndpoint({
 *   name: 'support-agent',
 *   title: 'Support agent',
 *   sources: [{type: 'dataset', id: 'abc123.production'}],
 * })
 * ```
 *
 * @example Knowledge base and dataset sources
 * ```ts
 * const productDocs = defineContextKnowledgeBase({
 *   name: 'product-docs',
 *   title: 'Product docs',
 *   description: 'Everything about the product',
 * })
 *
 * defineContextMcpEndpoint({
 *   name: 'support-agent',
 *   title: 'Support agent',
 *   sources: [productDocs, {type: 'dataset', id: 'abc123.production'}],
 *   instructions: 'Answer questions about the product.',
 *   groqFilter: '_type in ["article", "faq"]',
 * })
 * ```
 *
 * @example Dataset settings
 * ```ts
 * defineContextMcpEndpoint({
 *   name: 'editor-agent',
 *   title: 'Editor agent',
 *   sources: [{type: 'dataset', id: 'abc123.production', workspace: 'marketing', perspective: 'drafts', semanticSearch: false}],
 * })
 * ```
 *
 * @example A dataset in the blueprint
 * ```ts
 * const project = defineProject({name: 'my-project'})
 * const dataset = defineDataset({name: 'production', project})
 * // The endpoint needs a deployed Studio for the dataset, so agents can read its schema
 * const studio = defineStudio({name: 'studio', root: 'studio', project})
 *
 * defineContextMcpEndpoint({
 *   name: 'support-agent',
 *   title: 'Support agent',
 *   sources: [{type: 'dataset', id: dataset, perspective: 'drafts'}],
 *   lifecycle: {dependsOn: [studio]},
 * })
 * ```
 * @param parameters The MCP endpoint configuration
 * @public
 * @beta
 * @category Definers
 * @expandType BlueprintContextMcpEndpointConfig
 * @returns The MCP endpoint resource
 */
export function defineContextMcpEndpoint(parameters: BlueprintContextMcpEndpointConfig): BlueprintContextMcpEndpointResource {
  const {lifecycle, sources, ...rest} = parameters

  const mcpEndpointResource: BlueprintContextMcpEndpointResource = {
    ...rest,
    type: 'sanity.context.mcp',
    sources: Array.isArray(sources) ? sources.map(toMcpEndpointSource) : sources,
  }
  if (lifecycle) mcpEndpointResource.lifecycle = toLifecycle(lifecycle)

  runValidation(mcpEndpointResource, () => validateContextMcpEndpoint(mcpEndpointResource))

  return mcpEndpointResource
}

/**
 * Turns knowledge base and dataset resources into the sources the endpoint serves. Malformed sources pass through
 * untouched, so validation reports them instead of throwing here.
 * @param source A source, or the resource to serve
 * @returns The source of the endpoint resource
 */
function toMcpEndpointSource(source: BlueprintContextMcpEndpointConfig['sources'][number]): ContextMcpEndpointSource {
  if (typeof source !== 'object' || source === null) return source
  if (source.type === 'sanity.context.knowledge-base') return {type: 'knowledge-base', id: toReference(source)}
  if (source.type === 'sanity.project.dataset') return {type: 'dataset', id: toReference(source, 'resourceId')}
  if (source.type === 'dataset') return {...source, id: toReference(source.id, 'resourceId')}
  return source
}
