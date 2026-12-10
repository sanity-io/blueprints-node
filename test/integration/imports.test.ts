import {
  defineApplication,
  defineAssetSourceView,
  defineBlueprint,
  defineContentResource,
  defineContextKnowledgeBase,
  defineContextMcpEndpoint,
  defineCorsOrigin,
  defineDataset,
  defineDocumentFunction,
  defineDocumentWebhook,
  defineFunction,
  defineMediaLibraryAssetFunction,
  defineMediaLibraryConfig,
  definePanelView,
  definePermission,
  defineProjectRole,
  definePubSubFunction,
  defineQueueFunction,
  defineResource,
  defineRole,
  defineScheduledFunction,
  defineSyncTagInvalidateFunction,
  defineTileView,
  defineWebWorker,
  defineWindowView,
  validateApplication,
  validateBlueprint,
  validateContentResource,
  validateContextKnowledgeBase,
  validateContextMcpEndpoint,
  validateCorsOrigin,
  validateDataset,
  validateDocumentFunction,
  validateDocumentWebhook,
  validateFunction,
  validateMediaLibraryAssetFunction,
  validateMediaLibraryConfig,
  validatePermission,
  validatePubSubFunction,
  validateQueueFunction,
  validateResource,
  validateRole,
  validateSyncTagInvalidateFunction,
} from '@sanity/blueprints'
import {resources} from '@sanity/blueprints/discovery'
import {readBlueprint, readStack} from '@sanity/blueprints/resolve'
import {describe, expect, it} from 'vitest'

describe('package imports', () => {
  it('should import defineBlueprint', () => {
    expect(defineBlueprint).toBeInstanceOf(Function)
  })

  it('should import defineApplication', () => {
    expect(defineApplication).toBeInstanceOf(Function)
  })

  it('should import defineWindowView', () => {
    expect(defineWindowView).toBeInstanceOf(Function)
  })

  it('should import definePanelView', () => {
    expect(definePanelView).toBeInstanceOf(Function)
  })

  it('should import defineAssetSourceView', () => {
    expect(defineAssetSourceView).toBeInstanceOf(Function)
  })

  it('should import defineTileView', () => {
    expect(defineTileView).toBeInstanceOf(Function)
  })

  it('should import defineWebWorker', () => {
    expect(defineWebWorker).toBeInstanceOf(Function)
  })

  it('should import defineMediaLibraryConfig', () => {
    expect(defineMediaLibraryConfig).toBeInstanceOf(Function)
  })

  it('should import validateApplication', () => {
    expect(validateApplication).toBeInstanceOf(Function)
  })

  it('should import validateMediaLibraryConfig', () => {
    expect(validateMediaLibraryConfig).toBeInstanceOf(Function)
  })

  it('should import validateContentResource', () => {
    expect(validateContentResource).toBeInstanceOf(Function)
  })

  it('should import validatePermission', () => {
    expect(validatePermission).toBeInstanceOf(Function)
  })

  it('should import defineContextKnowledgeBase', () => {
    expect(defineContextKnowledgeBase).toBeInstanceOf(Function)
  })

  it('should import defineContextMcpEndpoint', () => {
    expect(defineContextMcpEndpoint).toBeInstanceOf(Function)
  })

  it('should import defineCorsOrigin', () => {
    expect(defineCorsOrigin).toBeInstanceOf(Function)
  })

  it('should import defineDataset', () => {
    expect(defineDataset).toBeInstanceOf(Function)
  })

  it('should import defineDocumentFunction', () => {
    expect(defineDocumentFunction).toBeInstanceOf(Function)
  })

  it('should import defineScheduledFunction', () => {
    expect(defineScheduledFunction).toBeInstanceOf(Function)
  })

  it('should import defineSyncTagInvalidateFunction', () => {
    expect(defineSyncTagInvalidateFunction).toBeInstanceOf(Function)
  })

  it('should import defineQueueFunction', () => {
    expect(defineQueueFunction).toBeInstanceOf(Function)
  })

  it('should import definePubSubFunction', () => {
    expect(definePubSubFunction).toBeInstanceOf(Function)
  })

  it('should import defineDocumentWebhook', () => {
    expect(defineDocumentWebhook).toBeInstanceOf(Function)
  })

  it('should import defineFunction', () => {
    expect(defineFunction).toBeInstanceOf(Function)
  })

  it('should import defineMediaLibraryAssetFunction', () => {
    expect(defineMediaLibraryAssetFunction).toBeInstanceOf(Function)
  })

  it('should import defineContentResource', () => {
    expect(defineContentResource).toBeInstanceOf(Function)
  })

  it('should import definePermission', () => {
    expect(definePermission).toBeInstanceOf(Function)
  })

  it('should import defineProjectRole', () => {
    expect(defineProjectRole).toBeInstanceOf(Function)
  })

  it('should import defineResource', () => {
    expect(defineResource).toBeInstanceOf(Function)
  })

  it('should import defineRole', () => {
    expect(defineRole).toBeInstanceOf(Function)
  })

  it('should import validateBlueprint', () => {
    expect(validateBlueprint).toBeInstanceOf(Function)
  })

  it('should import validateContextKnowledgeBase', () => {
    expect(validateContextKnowledgeBase).toBeInstanceOf(Function)
  })

  it('should import validateContextMcpEndpoint', () => {
    expect(validateContextMcpEndpoint).toBeInstanceOf(Function)
  })

  it('should import validateCorsOrigin', () => {
    expect(validateCorsOrigin).toBeInstanceOf(Function)
  })

  it('should import validateDataset', () => {
    expect(validateDataset).toBeInstanceOf(Function)
  })

  it('should import validateDocumentFunction', () => {
    expect(validateDocumentFunction).toBeInstanceOf(Function)
  })

  it('should import validateSyncTagInvalidateFunction', () => {
    expect(validateSyncTagInvalidateFunction).toBeInstanceOf(Function)
  })

  it('should import validateQueueFunction', () => {
    expect(validateQueueFunction).toBeInstanceOf(Function)
  })

  it('should import validatePubSubFunction', () => {
    expect(validatePubSubFunction).toBeInstanceOf(Function)
  })

  it('should import validateDocumentWebhook', () => {
    expect(validateDocumentWebhook).toBeInstanceOf(Function)
  })

  it('should import validateFunction', () => {
    expect(validateFunction).toBeInstanceOf(Function)
  })

  it('should import validateMediaLibraryAssetFunction', () => {
    expect(validateMediaLibraryAssetFunction).toBeInstanceOf(Function)
  })

  it('should import validateRole', () => {
    expect(validateRole).toBeInstanceOf(Function)
  })

  it('should import validateResource', () => {
    expect(validateResource).toBeInstanceOf(Function)
  })

  it('should import validateRole', () => {
    expect(validateRole).toBeInstanceOf(Function)
  })

  it('should import the @sanity/blueprints/discovery entry point', () => {
    for (const lookup of [resources.project, resources.dataset, resources.cors, resources.role, resources.studio]) {
      expect(lookup).toBeInstanceOf(Function)
    }
  })

  it('should import the @sanity/blueprints/resolve entry point', () => {
    for (const fn of [readBlueprint, readStack]) {
      expect(fn).toBeInstanceOf(Function)
    }
  })
})
