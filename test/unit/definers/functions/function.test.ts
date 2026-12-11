import {describe, expect, test} from 'vitest'
import {type BlueprintFunctionEvent, defineDataset, defineFunction, defineProject, defineRobotToken} from '../../../../src/index.js'
import {getValidationErrors} from '../../../../src/utils/validation.js'
import {defineBlueprintForResource} from '../../../helpers/index.js'

describe('defineFunction', () => {
  describe('direct and sync', () => {
    test('should make a pubsub function by default', () => {
      const fn = defineFunction({name: 'test'})
      expect(fn).toMatchObject({type: 'sanity.function.pubsub', name: 'test', src: 'functions/test'})
      expect(getValidationErrors(fn)).toStrictEqual([])
    })

    test('should make a pubsub function for sync: true, without a sync field', () => {
      const fn = defineFunction({name: 'test', sync: true})
      expect(fn.type).toBe('sanity.function.pubsub')
      expect(fn).not.toHaveProperty('sync')
      expect(getValidationErrors(fn)).toStrictEqual([])
    })

    test('should keep the project of a direct function', () => {
      const fn = defineFunction({name: 'test', project: 'abc123'})
      expect(fn.project).toBe('abc123')
    })
  })

  describe('events', () => {
    test('should make a document function and default `on` to publish', () => {
      const fn = defineFunction({name: 'test', event: {type: 'document', filter: "_type == 'post'"}})
      expect(fn.type).toBe('sanity.function.document')
      expect(fn.event).toStrictEqual({on: ['publish'], filter: "_type == 'post'"})
      expect(getValidationErrors(fn)).toStrictEqual([])
    })

    test('should accept a dataset resource in a document event', () => {
      const dataset = defineDataset({name: 'production'})
      const fn = defineFunction({name: 'test', event: {type: 'document', resource: dataset}})
      expect(fn.event).toStrictEqual({on: ['publish'], resource: {type: 'dataset', id: '$.resources.production.resourceId'}})
      expect(getValidationErrors(fn)).toStrictEqual([])
    })

    test('should make a media library function', () => {
      const fn = defineFunction({
        name: 'test',
        event: {type: 'media-library', on: ['create'], resource: {type: 'media-library', id: 'ml-id'}},
      })
      expect(fn.type).toBe('sanity.function.media-library.asset')
      expect(fn.event).toStrictEqual({on: ['create'], resource: {type: 'media-library', id: 'ml-id'}})
      expect(getValidationErrors(fn)).toStrictEqual([])
    })

    test('should make a sync tag invalidate function, with an event only when `resource` is set', () => {
      const bare = defineFunction({name: 'test', event: {type: 'sync-tag-invalidate'}})
      expect(bare.type).toBe('sanity.function.sync-tag-invalidate')
      expect(bare).not.toHaveProperty('event')
      expect(getValidationErrors(bare)).toStrictEqual([])

      const scoped = defineFunction({name: 'test', event: {type: 'sync-tag-invalidate', resource: {type: 'dataset', id: 'proj.ds'}}})
      expect(scoped.event).toStrictEqual({resource: {type: 'dataset', id: 'proj.ds'}})
      expect(getValidationErrors(scoped)).toStrictEqual([])
    })

    test('should make a cron function with explicit fields, in the organization scope', () => {
      const fn = defineFunction({name: 'test', project: 'abc123', event: {type: 'schedule', expression: '0 9 * * *'}})
      expect(fn.type).toBe('sanity.function.cron')
      expect(fn.event).toStrictEqual({minute: '0', hour: '9', dayOfMonth: '*', month: '*', dayOfWeek: '*'})
      expect(fn).not.toHaveProperty('project')
      expect(getValidationErrors(fn)).toStrictEqual([])
    })

    test('should move the schedule timezone onto the resource', () => {
      const fn = defineFunction({name: 'test', event: {type: 'schedule', expression: 'every day at 9am', timezone: 'Europe/Oslo'}})
      expect(fn).toMatchObject({type: 'sanity.function.cron', timezone: 'Europe/Oslo'})
      expect(fn.event).not.toHaveProperty('timezone')
      expect(getValidationErrors(fn)).toStrictEqual([])
    })

    const events: [string, BlueprintFunctionEvent, string][] = [
      ['document', {type: 'document', on: ['create']}, 'sanity.function.document'],
      ['media-library', {type: 'media-library', resource: {type: 'media-library', id: 'ml'}}, 'sanity.function.media-library.asset'],
      ['sync-tag-invalidate', {type: 'sync-tag-invalidate'}, 'sanity.function.sync-tag-invalidate'],
      ['schedule', {type: 'schedule', expression: '0 9 * * *'}, 'sanity.function.cron'],
    ]
    test.each(events)('should not leave `type` on the %s event', (_name, event, resourceType) => {
      const fn = defineFunction({name: 'test', event})
      expect(fn.type).toBe(resourceType)
      if ('event' in fn && fn.event) expect(fn.event).not.toHaveProperty('type')
    })
  })

  describe('queue', () => {
    test('should treat a numeric concurrency as a limit', () => {
      const fn = defineFunction({name: 'test', queue: {concurrency: 5, debounce: 10}})
      expect(fn).toMatchObject({type: 'sanity.function.queue', concurrency: {limit: 5}, debounce: {window: 10}})
      expect(fn).not.toHaveProperty('event')
      expect(getValidationErrors(fn)).toStrictEqual([])
    })

    test('should pass a full queue config through', () => {
      const fn = defineFunction({
        name: 'test',
        queue: {concurrency: {limit: 1, fifo: true}, maxAttempts: 5, throttle: {limit: 10, period: '1 minute'}},
      })
      expect(fn).toMatchObject({
        type: 'sanity.function.queue',
        concurrency: {limit: 1, fifo: true},
        maxAttempts: 5,
        throttle: {limit: 10, period: 60},
      })
      expect(getValidationErrors(fn)).toStrictEqual([])
    })

    test('should attach the event of an event-triggered queue function', () => {
      const fn = defineFunction({name: 'test', event: {type: 'document', on: ['update']}, queue: {concurrency: 2}})
      expect(fn).toMatchObject({type: 'sanity.function.queue', event: {type: 'document', on: ['update']}, concurrency: {limit: 2}})
      expect(getValidationErrors(fn)).toStrictEqual([])
    })
  })

  describe('queue fields', () => {
    test('should leave the queue fields out when not provided, so the functions service defaults apply', () => {
      const fn = defineFunction({name: 'test', queue: true})
      expect(fn.type).toBe('sanity.function.queue')
      for (const key of ['event', 'concurrency', 'debounce', 'throttle', 'maxAttempts']) expect(fn).not.toHaveProperty(key)
    })

    test('should pass a full concurrency config through unchanged', () => {
      const concurrency = {limit: 5, fifo: true, key: 'event.data.documentId'}
      expect(defineFunction({name: 'test', queue: {concurrency}}).concurrency).toStrictEqual(concurrency)
    })

    test('should parse a debounce given as a number, a duration string or a config', () => {
      expect(defineFunction({name: 'test', queue: {debounce: 69}}).debounce).toStrictEqual({window: 69})
      expect(defineFunction({name: 'test', queue: {debounce: '69s'}}).debounce).toStrictEqual({window: 69})
      expect(
        defineFunction({name: 'test', queue: {debounce: {window: '69s', maxWindow: '1 hour', key: 'event.data._id'}}}).debounce,
      ).toStrictEqual({
        window: 69,
        maxWindow: 3_600,
        key: 'event.data._id',
      })
    })

    test('should parse a throttle period and keep the rest of the config', () => {
      const fn = defineFunction({name: 'test', queue: {throttle: {limit: 100, period: '1 minute', burst: 10, key: 'event.data.tenantId'}}})
      expect(fn.throttle).toStrictEqual({limit: 100, period: 60, burst: 10, key: 'event.data.tenantId'})
    })

    test('should combine debounce and throttle', () => {
      const fn = defineFunction({name: 'test', queue: {debounce: '30s', throttle: {limit: 10, period: 60}}})
      expect(fn).toMatchObject({debounce: {window: 30}, throttle: {limit: 10, period: 60}})
    })

    test('should throw if a duration cannot be parsed', () => {
      expect(() => defineFunction({name: 'test', queue: {debounce: 'invalid'}})).toThrow('Invalid duration: invalid')
      expect(() => defineFunction({name: 'test', queue: {throttle: {limit: 10, period: 'invalid'}}})).toThrow('Invalid duration: invalid')
    })

    test('should default `on` to publish in a queued document or media library event, and keep `type`', () => {
      expect(defineFunction({name: 'test', event: {type: 'document'}, queue: true}).event).toStrictEqual({
        type: 'document',
        on: ['publish'],
      })
      const mediaLibrary = defineFunction({
        name: 'test',
        event: {type: 'media-library', resource: {type: 'media-library', id: 'ml'}},
        queue: true,
      })
      expect(mediaLibrary.event).toStrictEqual({type: 'media-library', on: ['publish'], resource: {type: 'media-library', id: 'ml'}})
    })

    test('should keep the type of a queued sync tag invalidate event', () => {
      const fn = defineFunction({
        name: 'test',
        event: {type: 'sync-tag-invalidate', resource: {type: 'dataset', id: 'proj.ds'}},
        queue: true,
      })
      expect(fn.event).toStrictEqual({type: 'sync-tag-invalidate', resource: {type: 'dataset', id: 'proj.ds'}})
    })

    test('should report queue validation errors when the function is put in a blueprint', () => {
      const valid = defineFunction({
        name: 'test',
        queue: {concurrency: {limit: 1, fifo: true}, debounce: {window: 30, key: 'event.data._id'}},
      })
      expect(() => defineBlueprintForResource(valid)).not.toThrow()
      expect(() => defineBlueprintForResource(defineFunction({name: 'test', queue: {concurrency: {limit: 1}}}))).toThrow(
        'A `concurrency` limit of 1 needs `fifo: true`',
      )
      expect(() =>
        defineBlueprintForResource(defineFunction({name: 'test', queue: {throttle: {limit: 10, period: 60, burst: 11}}})),
      ).toThrow('`burst` must be less than or equal to `limit`')
    })
  })

  describe('references to other resources', () => {
    test('should turn robot token and project resources into references', () => {
      const robot = defineRobotToken({name: 'fn-robot', memberships: [{project: 'abc123', roleNames: ['editor']}]})
      const project = defineProject({name: 'my-project', displayName: 'My project'})
      const fn = defineFunction({name: 'test', robotToken: robot, project})
      expect(fn.robotToken).toBe('$.resources.fn-robot')
      expect(fn.project).toBe('$.resources.my-project')
      expect(getValidationErrors(fn)).toStrictEqual([])
    })

    test('should turn a dataset resource in a queued event into a reference', () => {
      const dataset = defineDataset({name: 'production'})
      const fn = defineFunction({name: 'test', event: {type: 'document', resource: dataset}, queue: {concurrency: 2}})
      expect(fn.type).toBe('sanity.function.queue')
      if (fn.type === 'sanity.function.queue') {
        expect(fn.event).toMatchObject({type: 'document', resource: {type: 'dataset', id: '$.resources.production.resourceId'}})
      }
    })

    test('should turn a dataset resource in a sync tag invalidate event into a reference', () => {
      const dataset = defineDataset({name: 'production'})
      const fn = defineFunction({name: 'test', event: {type: 'sync-tag-invalidate', resource: dataset}})
      expect(fn.event).toStrictEqual({resource: {type: 'dataset', id: '$.resources.production.resourceId'}})
    })
  })

  describe('validation', () => {
    test('should reject sync with event and point to the alternative', () => {
      // @ts-expect-error sync can't be combined with event
      const fn = defineFunction({name: 'test', sync: true, event: {type: 'document'}})
      const errors = getValidationErrors(fn)
      expect(errors).toHaveLength(1)
      expect(errors[0].message).toMatch(/`sync` cannot be combined with `event`.*remove `sync`/i)
    })

    test('should reject sync with queue and point to the alternative', () => {
      // @ts-expect-error sync can't be combined with queue
      const fn = defineFunction({name: 'test', sync: true, queue: {concurrency: 2}})
      const errors = getValidationErrors(fn)
      expect(errors).toHaveLength(1)
      expect(errors[0].message).toMatch(/`sync` cannot be combined with `queue`.*remove `sync`/i)
    })

    test('should reject a non-boolean sync', () => {
      // @ts-expect-error sync must be a boolean
      const fn = defineFunction({name: 'test', sync: 'yes'})
      expect(getValidationErrors(fn)).toContainEqual({type: 'invalid_type', message: '`sync` must be a boolean'})
    })

    test('should reject an unknown event type', () => {
      // @ts-expect-error unknown event type
      const fn = defineFunction({name: 'test', event: {type: 'nope'}})
      expect(getValidationErrors(fn)).toContainEqual({
        type: 'invalid_value',
        message: '`event.type` must be one of document, media-library, sync-tag-invalidate, schedule',
      })
    })

    test('should reject a missing event type', () => {
      // @ts-expect-error event.type is required
      const fn = defineFunction({name: 'test', event: {on: ['create']}})
      expect(getValidationErrors(fn).map((e) => e.type)).toStrictEqual(['missing_parameter'])
      expect(getValidationErrors(fn)[0].message).toMatch(/`event.type` is required/)
    })

    test('should reject an event or queue that is not an object', () => {
      // @ts-expect-error event must be an object
      expect(getValidationErrors(defineFunction({name: 'test', event: 'document'}))).toContainEqual({
        type: 'invalid_type',
        message: '`event` must be an object',
      })
      // @ts-expect-error queue can't be false
      expect(getValidationErrors(defineFunction({name: 'test', queue: false}))).toContainEqual({
        type: 'invalid_type',
        message: '`queue` must be `true` or an object',
      })
      // @ts-expect-error queue must be true or an object
      expect(getValidationErrors(defineFunction({name: 'test', queue: 5}))).toContainEqual({
        type: 'invalid_type',
        message: '`queue` must be `true` or an object',
      })
    })

    test('should reject queue with a schedule event', () => {
      const fn = defineFunction({name: 'test', event: {type: 'schedule', expression: '0 9 * * *'}, queue: {concurrency: 2}})
      const errors = getValidationErrors(fn)
      expect(errors).toHaveLength(1)
      expect(errors[0].message).toMatch(/`queue` cannot be combined with a `schedule` event/)
    })

    test('should report a missing media library resource', () => {
      // @ts-expect-error resource is required
      const fn = defineFunction({name: 'test', event: {type: 'media-library'}})
      expect(getValidationErrors(fn)).toContainEqual({
        type: 'missing_parameter',
        message: '`resource` is required for a media library function',
      })
    })

    test('should report an invalid dataset resource on a document event', () => {
      const fn = defineFunction({name: 'test', event: {type: 'document', resource: {type: 'dataset', id: 'nodot'}}})
      expect(getValidationErrors(fn)).toContainEqual({
        type: 'invalid_format',
        message: '`event.resource.id` must be in the format <projectId>.<datasetName>',
      })
    })

    test('should report an invalid schedule', () => {
      // @ts-expect-error schedule needs a schedule
      const fn = defineFunction({name: 'test', event: {type: 'schedule'}})
      expect(getValidationErrors(fn).length).toBeGreaterThan(0)
    })

    test('should still report errors when the config is not an object', () => {
      // @ts-expect-error config must be an object
      const fn = defineFunction(undefined)
      expect(getValidationErrors(fn)).toContainEqual({type: 'invalid_value', message: 'Function config must be provided'})
    })
  })
})
