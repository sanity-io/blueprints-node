import {afterEach, describe, expect, test, vi} from 'vitest'
import * as index from '../../../src/index.js'
import * as functions from '../../../src/validation/functions.js'

describe('validateFunction', () => {
  afterEach(() => {
    vi.resetAllMocks()
  })

  describe('happy paths', () => {
    test('should accept a valid function', () => {
      const errors = functions.validateFunction({name: 'test-function', type: 'test'})
      expect(errors).toHaveLength(0)
    })
    test('should accept a function with undefined env', () => {
      const errors = functions.validateFunction({name: 'test-function', type: 'test', env: undefined})
      expect(errors).toHaveLength(0)
    })
  })
  describe('sad paths', () => {
    test('should return an error if validateResource returns an error', () => {
      const spy = vi.spyOn(index, 'validateResource').mockImplementation(() => [{type: 'test', message: 'this is a test'}])
      const errors = functions.validateFunction({name: 'test-function', type: 'test'})

      expect(errors).toContainEqual({type: 'test', message: 'this is a test'})
      expect(spy).toHaveBeenCalledOnce()
    })

    test('should return an error if config is falsey', () => {
      const errors = functions.validateFunction(undefined)
      expect(errors).toContainEqual({
        type: 'invalid_value',
        message: 'Function config must be provided',
      })
    })

    test('should return an error if config is not an object', () => {
      const errors = functions.validateFunction(1)
      expect(errors).toContainEqual({
        type: 'invalid_type',
        message: 'Function config must be an object',
      })
    })

    test('should return an error if name is not provided', () => {
      const errors = functions.validateFunction({})
      expect(errors).toContainEqual({type: 'missing_parameter', message: '`name` is required'})
    })

    test('should return an error if name is not a string', () => {
      const errors = functions.validateFunction({name: 1})
      expect(errors).toContainEqual({type: 'invalid_type', message: '`name` must be a string'})
    })
    test('should validate the name when higher-level functions are called', () => {
      const docFnErrors = functions.validateDocumentFunction({})
      expect(docFnErrors).toContainEqual({type: 'missing_parameter', message: '`name` is required'})

      const mlFnErrors = functions.validateMediaLibraryAssetFunction({})
      expect(mlFnErrors).toContainEqual({type: 'missing_parameter', message: '`name` is required'})
    })

    test('should return an error if the type is not provided', () => {
      const errors = functions.validateFunction({})
      expect(errors).toContainEqual({
        type: 'missing_parameter',
        message: '`type` is required',
      })
    })

    test('should return an error if the type is not a string', () => {
      const errors = functions.validateFunction({type: 1})
      expect(errors).toContainEqual({
        type: 'invalid_type',
        message: '`type` must be a string',
      })
    })

    test('should return an error if memory is not a number', () => {
      const errors = functions.validateFunction({name: 'test', memory: '1'})
      expect(errors).toContainEqual({type: 'invalid_type', message: '`memory` must be a number'})
    })

    test('should return an error if timeout is not a number', () => {
      const errors = functions.validateFunction({name: 'test', timeout: '1'})
      expect(errors).toContainEqual({type: 'invalid_type', message: '`timeout` must be a number'})
    })

    test('should return an error if robotToken is not a string', () => {
      const errors = functions.validateFunction({name: 'test', robotToken: 123})
      expect(errors).toContainEqual({type: 'invalid_type', message: '`robotToken` must be a string'})
    })

    test('should return an error if runtime is not a valid runtime', () => {
      const errors = functions.validateFunction({name: 'test', type: 'test', runtime: 'python'})
      expect(errors).toContainEqual({type: 'invalid_value', message: `\`runtime\` must be one of ${index.VALID_RUNTIMES.join(', ')}`})
    })

    test('should return an error if env is not an object', () => {
      const errors = functions.validateFunction({name: 'test', type: 'test', env: 'string'})
      expect(errors).toContainEqual({type: 'invalid_type', message: '`env` must be an object'})
    })

    test('should return an error if env[key] is not a string', () => {
      const errors = functions.validateFunction({name: 'test', type: 'test', env: {key: 1}})
      expect(errors).toContainEqual({type: 'invalid_type', message: '`env[key]` must be a string'})
    })
  })
})

describe('validateDocumentFunction', () => {
  afterEach(() => {
    vi.resetAllMocks()
  })

  describe('happy paths', () => {
    test('should accept a valid document function', () => {
      const errors = functions.validateDocumentFunction({
        name: 'test',
        type: 'sanity.function.document',
        event: {filter: '_type == "post"'},
      })
      expect(errors).toHaveLength(0)
    })
    test('should accept a function with a reference as the resource id', () => {
      const errors = functions.validateDocumentFunction({
        name: 'test',
        type: 'sanity.function.document',
        event: {
          filter: '_type == "post"',
          resource: {
            type: 'dataset',
            id: `$.resources.test-dataset.resourceId`,
          },
        },
      })
      expect(errors).toHaveLength(0)
    })
  })
  describe('sad paths', () => {
    test('should return an error if validateResource returns an error', () => {
      const spy = vi.spyOn(index, 'validateResource').mockImplementation(() => [{type: 'test', message: 'this is a test'}])
      const errors = functions.validateDocumentFunction({
        name: 'test',
        type: 'sanity.function.document',
        event: {filter: '_type == "post"'},
      })

      expect(errors).toContainEqual({type: 'test', message: 'this is a test'})
      expect(spy).toHaveBeenCalledOnce()
    })

    test('should return an error if event keys are defined using a mix of under the event object as well as at the top level', () => {
      const errors = functions.validateDocumentFunction({
        name: 'test',
        event: {on: ['publish']},
        filter: '_type == "post"',
      })
      expect(errors).toContainEqual({
        type: 'invalid_property',
        message:
          '`event` properties should be specified under the `event` key - specifying them at the top level is deprecated. The following keys were specified at the top level: `filter`',
      })
    })

    test('should return an error if the type is not `sanity.function.document`', () => {
      const errors = functions.validateDocumentFunction({type: 'invalid'})
      expect(errors).toContainEqual({
        type: 'invalid_value',
        message: '`type` must be `sanity.function.document`',
      })
    })

    test('should return an error if event.on is not an array', () => {
      const errors = functions.validateDocumentFunction({name: 'test', event: {on: 'publish'}})
      expect(errors).toContainEqual({type: 'invalid_type', message: '`event.on` must be an array'})
    })

    test('should return an error if event.resource.type is empty or not dataset', () => {
      let errors = functions.validateDocumentFunction({name: 'test', event: {on: ['update'], resource: {type: 'a', id: 'myProject.*'}}})
      expect(errors).toContainEqual({type: 'invalid_value', message: '`event.resource.type` must be "dataset"'})

      errors = functions.validateDocumentFunction({name: 'test', event: {on: ['update'], resource: {id: 'myProject.*'}}})
      expect(errors).toContainEqual({type: 'invalid_value', message: '`event.resource.type` must be "dataset"'})
    })

    test('should return an error if event.resource.id is invalid', () => {
      let errors = functions.validateDocumentFunction({
        name: 'test',
        event: {on: ['update'], resource: {type: 'dataset', id: 'notEnoughPeriods'}},
      })
      expect(errors).toContainEqual({
        type: 'invalid_format',
        message: '`event.resource.id` must be in the format <projectId>.<datasetName>',
      })

      errors = functions.validateDocumentFunction({
        name: 'test',
        event: {on: ['update'], resource: {type: 'dataset', id: 'too.many.periods'}},
      })
      expect(errors).toContainEqual({
        type: 'invalid_format',
        message: '`event.resource.id` must be in the format <projectId>.<datasetName>',
      })

      errors = functions.validateDocumentFunction({name: 'test', event: {on: ['update'], resource: {type: 'dataset'}}})
      expect(errors).toContainEqual({
        type: 'invalid_format',
        message: '`event.resource.id` must be in the format <projectId>.<datasetName>',
      })
    })
  })
})

describe('validateMediaLibraryAssetFunction', () => {
  const resource = {type: 'media-library' as const, id: 'ml12345'}

  afterEach(() => {
    vi.resetAllMocks()
  })

  describe('happy paths', () => {
    test('should accept a valid media library function', () => {
      const errors = functions.validateMediaLibraryAssetFunction({
        name: 'test',
        type: 'sanity.function.media-library.asset',
        event: {filter: '_type == "post"', resource},
      })
      expect(errors).toHaveLength(0)
    })
  })
  describe('sad paths', () => {
    test('should return an error if validateResource returns an error', () => {
      const spy = vi.spyOn(index, 'validateResource').mockImplementation(() => [{type: 'test', message: 'this is a test'}])
      const errors = functions.validateMediaLibraryAssetFunction({
        name: 'test',
        type: 'sanity.function.media-library.asset',
        event: {filter: '_type == "post"', resource},
      })

      expect(errors).toContainEqual({type: 'test', message: 'this is a test'})
      expect(spy).toHaveBeenCalledOnce()
    })

    test('should return an error if the type is not `sanity.function.document`', () => {
      const errors = functions.validateMediaLibraryAssetFunction({type: 'invalid'})
      expect(errors).toContainEqual({
        type: 'invalid_value',
        message: '`type` must be `sanity.function.media-library.asset`',
      })
    })

    test('should return an error if event.on is not an array', () => {
      const errors = functions.validateMediaLibraryAssetFunction({name: 'test', event: {on: 'publish'}})
      expect(errors).toContainEqual({type: 'invalid_type', message: '`event.on` must be an array'})
    })

    test('should return an error if event.resource.type is empty or not media-library', () => {
      let errors = functions.validateMediaLibraryAssetFunction({
        name: 'test',
        event: {on: ['update'], resource: {type: 'a', id: 'ml12345'}},
      })
      expect(errors).toContainEqual({type: 'invalid_value', message: '`event.resource.type` must be "media-library"'})

      errors = functions.validateMediaLibraryAssetFunction({name: 'test', event: {on: ['update'], resource: {id: 'ml12345'}}})
      expect(errors).toContainEqual({type: 'invalid_value', message: '`event.resource.type` must be "media-library"'})
    })
  })
})

describe('validateScheduledFunction', () => {
  const validEvent = {minute: '*', hour: '*', dayOfMonth: '*', month: '*', dayOfWeek: '*'}

  describe('happy paths', () => {
    test('should accept a valid scheduled function', () => {
      const errors = functions.validateScheduledFunction({
        name: 'test',
        type: 'sanity.function.cron',
        event: validEvent,
      })
      expect(errors).toHaveLength(0)
    })

    test.each(['*', '0', '59', '0-30', '*/5', '0-30/5', '0,15,30,45', '5,*/15'])('should accept valid minute expression %s', (minute) => {
      const errors = functions.validateScheduledFunction({
        name: 'test',
        type: 'sanity.function.cron',
        event: {...validEvent, minute},
      })
      expect(errors).toHaveLength(0)
    })

    test.each(['*', '0', '23', '0-23', '*/2', '0-12/3', '0,6,12,18'])('should accept valid hour expression %s', (hour) => {
      const errors = functions.validateScheduledFunction({
        name: 'test',
        type: 'sanity.function.cron',
        event: {...validEvent, hour},
      })
      expect(errors).toHaveLength(0)
    })

    test.each(['*', '1', '31', '1-15', '*/2', '1-15/2', '1,15,30'])('should accept valid dayOfMonth expression %s', (dayOfMonth) => {
      const errors = functions.validateScheduledFunction({
        name: 'test',
        type: 'sanity.function.cron',
        event: {...validEvent, dayOfMonth},
      })
      expect(errors).toHaveLength(0)
    })

    test.each(['*', '1', '12', 'JAN', 'DEC', 'JAN-MAR', 'jan-mar', '*/3', '1,6,12', 'JAN,JUL'])(
      'should accept valid month expression %s',
      (month) => {
        const errors = functions.validateScheduledFunction({
          name: 'test',
          type: 'sanity.function.cron',
          event: {...validEvent, month},
        })
        expect(errors).toHaveLength(0)
      },
    )

    test.each(['*', '0', '7', 'SUN', 'SAT', 'MON-FRI', 'mon-fri', '*/2', '1,3,5'])(
      'should accept valid dayOfWeek expression %s',
      (dayOfWeek) => {
        const errors = functions.validateScheduledFunction({
          name: 'test',
          type: 'sanity.function.cron',
          event: {...validEvent, dayOfWeek},
        })
        expect(errors).toHaveLength(0)
      },
    )

    test.each([
      'UTC',
      'America/New_York',
      'America/Los_Angeles',
      'America/Chicago',
      'America/Denver',
      'America/Sao_Paulo',
      'Europe/London',
      'Europe/Paris',
      'Europe/Berlin',
      'Europe/Moscow',
      'Africa/Cairo',
      'Africa/Nairobi',
      'Asia/Tokyo',
      'Asia/Shanghai',
      'Asia/Kolkata',
      'Asia/Dubai',
      'Asia/Singapore',
      'Australia/Sydney',
      'Pacific/Auckland',
      'Pacific/Honolulu',
    ])('should accept valid timezone %s', (timezone) => {
      const errors = functions.validateScheduledFunction({
        name: 'test',
        type: 'sanity.function.cron',
        event: validEvent,
        timezone,
      })
      expect(errors).toHaveLength(0)
    })
  })
  describe('sad paths', () => {
    test('should return an error if the type is not `sanity.function.cron`', () => {
      const errors = functions.validateScheduledFunction({type: 'invalid'})
      expect(errors).toContainEqual({
        type: 'invalid_value',
        message: '`type` must be `sanity.function.cron`',
      })
    })

    test('should return an error if event specifies expression and explicit properties', () => {
      const errors = functions.validateScheduledFunction({
        name: 'test',
        type: 'sanity.function.cron',
        event: {expression: '* * * * *', minute: '*', hour: '*', dayOfMonth: '*', month: '*', dayOfWeek: '*'},
      })
      expect(errors).toContainEqual({
        type: 'invalid_property',
        message: 'Cannot specify `expression`. Use `defineScheduledFunction` to convert this to explicit fields',
      })
    })

    test.each(['America/Duckberg', 'Canada/Letterkenny', 'Europe/Atlantis', 'Asia/Shangri_La', 'Tatooine/Mos_Eisley', 'invalid', ''])(
      'should return an error for invalid timezone %s',
      (timezone) => {
        const errors = functions.validateScheduledFunction({
          name: 'test',
          type: 'sanity.function.cron',
          event: validEvent,
          timezone,
        })
        expect(errors).toContainEqual({
          type: 'invalid_value',
          message: '`timezone` must be a valid IANA timezone',
        })
      },
    )

    test.each([123, true, null, {}, []])('should return an error if timezone is not a string (%s)', (timezone) => {
      const errors = functions.validateScheduledFunction({
        name: 'test',
        type: 'sanity.function.cron',
        event: validEvent,
        timezone,
      })
      expect(errors).toContainEqual({
        type: 'invalid_type',
        message: 'Function timezone must be a string',
      })
    })

    test('should return an error if event does not specify expression or explicit properties', () => {
      const errors = functions.validateScheduledFunction({
        name: 'test',
        type: 'sanity.function.cron',
        event: {},
      })
      expect(errors).toContainEqual({
        type: 'missing_parameter',
        message: '`minute` must be provided',
      })
    })

    test('should return an error if event is missing properties', () => {
      const func = {name: 'test', type: 'sanity.function.cron'}
      let errors = functions.validateScheduledFunction({
        ...func,
        event: {hour: '*', dayOfMonth: '*', month: '*', dayOfWeek: '*'},
      })
      expect(errors).toContainEqual({type: 'missing_parameter', message: '`minute` must be provided'})

      errors = functions.validateScheduledFunction({
        ...func,
        event: {minute: '*', dayOfMonth: '*', month: '*', dayOfWeek: '*'},
      })
      expect(errors).toContainEqual({type: 'missing_parameter', message: '`hour` must be provided'})

      errors = functions.validateScheduledFunction({
        ...func,
        event: {hour: '*', minute: '*', month: '*', dayOfWeek: '*'},
      })
      expect(errors).toContainEqual({type: 'missing_parameter', message: '`dayOfMonth` must be provided'})

      errors = functions.validateScheduledFunction({
        ...func,
        event: {hour: '*', minute: '*', dayOfMonth: '*', dayOfWeek: '*'},
      })
      expect(errors).toContainEqual({type: 'missing_parameter', message: '`month` must be provided'})

      errors = functions.validateScheduledFunction({
        ...func,
        event: {hour: '*', minute: '*', dayOfMonth: '*', month: '*'},
      })
      expect(errors).toContainEqual({type: 'missing_parameter', message: '`dayOfWeek` must be provided'})
    })

    test('should return an error if event are not string properties', () => {
      const func = {name: 'test', type: 'sanity.function.cron'}
      let errors = functions.validateScheduledFunction({
        ...func,
        event: {minute: 1, hour: '*', dayOfMonth: '*', month: '*', dayOfWeek: '*'},
      })
      expect(errors).toContainEqual({type: 'invalid_type', message: '`minute` must be a string'})

      errors = functions.validateScheduledFunction({
        ...func,
        event: {minute: '*', hour: 1, dayOfMonth: '*', month: '*', dayOfWeek: '*'},
      })
      expect(errors).toContainEqual({type: 'invalid_type', message: '`hour` must be a string'})

      errors = functions.validateScheduledFunction({
        ...func,
        event: {minute: '*', hour: '*', dayOfMonth: 1, month: '*', dayOfWeek: '*'},
      })
      expect(errors).toContainEqual({type: 'invalid_type', message: '`dayOfMonth` must be a string'})

      errors = functions.validateScheduledFunction({
        ...func,
        event: {minute: '*', hour: '*', dayOfMonth: '*', month: 1, dayOfWeek: '*'},
      })
      expect(errors).toContainEqual({type: 'invalid_type', message: '`month` must be a string'})

      errors = functions.validateScheduledFunction({
        ...func,
        event: {minute: '*', hour: '*', dayOfMonth: '*', month: '*', dayOfWeek: 1},
      })
      expect(errors).toContainEqual({type: 'invalid_type', message: '`dayOfWeek` must be a string'})
    })

    test.each(['60', '-1', 'abc', '*/60', '60-70', '0-60', '0,60', '*/', '5/', ' ', '*  *'])(
      'should return an error for invalid minute expression %s',
      (minute) => {
        const errors = functions.validateScheduledFunction({
          name: 'test',
          type: 'sanity.function.cron',
          event: {...validEvent, minute},
        })
        expect(errors).toContainEqual(
          expect.objectContaining({
            type: 'invalid_value',
            message: expect.stringMatching(/Invalid minute field:/),
          }),
        )
      },
    )

    test.each(['24', '25', '-1', 'abc', '*/0', '*/24', '0-24', '24-25', '0,24'])(
      'should return an error for invalid hour expression %s',
      (hour) => {
        const errors = functions.validateScheduledFunction({
          name: 'test',
          type: 'sanity.function.cron',
          event: {...validEvent, hour},
        })
        expect(errors).toContainEqual(
          expect.objectContaining({
            type: 'invalid_value',
            message: expect.stringMatching(/Invalid hour field:/),
          }),
        )
      },
    )

    test.each(['0', '32', '-1', 'abc', '*/0', '*/32', '0-15', '1-32', '0,15'])(
      'should return an error for invalid dayOfMonth expression %s',
      (dayOfMonth) => {
        const errors = functions.validateScheduledFunction({
          name: 'test',
          type: 'sanity.function.cron',
          event: {...validEvent, dayOfMonth},
        })
        expect(errors).toContainEqual(
          expect.objectContaining({
            type: 'invalid_value',
            message: expect.stringMatching(/Invalid dayOfMonth field:/),
          }),
        )
      },
    )

    test.each(['0', '13', '-1', 'abc', 'JANUARY', 'XYZ', '*/0', '*/13', '0-6', '1-13', 'JAN-XYZ'])(
      'should return an error for invalid month expression %s',
      (month) => {
        const errors = functions.validateScheduledFunction({
          name: 'test',
          type: 'sanity.function.cron',
          event: {...validEvent, month},
        })
        expect(errors).toContainEqual(
          expect.objectContaining({
            type: 'invalid_value',
            message: expect.stringMatching(/Invalid month field:/),
          }),
        )
      },
    )

    test.each(['8', '9', '-1', 'abc', 'MONDAY', 'XYZ', '*/8', '0-8', 'MON-XYZ'])(
      'should return an error for invalid dayOfWeek expression %s',
      (dayOfWeek) => {
        const errors = functions.validateScheduledFunction({
          name: 'test',
          type: 'sanity.function.cron',
          event: {...validEvent, dayOfWeek},
        })
        expect(errors).toContainEqual(
          expect.objectContaining({
            type: 'invalid_value',
            message: expect.stringMatching(/Invalid dayOfWeek field:/),
          }),
        )
      },
    )
  })
})

describe('validateSyncTagInvalidateFunction', () => {
  describe('happy paths', () => {
    test('should accept a valid sync tag invalidate function without any optional properties', () => {
      const errors = functions.validateSyncTagInvalidateFunction({
        name: 'test',
        type: 'sanity.function.sync-tag-invalidate',
      })
      expect(errors).toStrictEqual([])
    })
    test('should accept a valid sync tag invalidate function with optional dataset specifier', () => {
      const errors = functions.validateSyncTagInvalidateFunction({
        name: 'test',
        type: 'sanity.function.sync-tag-invalidate',
        event: {resource: {type: 'dataset', id: 'myProj.myDataset'}},
      })
      expect(errors).toStrictEqual([])
    })
    test('should accept a function with a reference as the resource id', () => {
      const errors = functions.validateSyncTagInvalidateFunction({
        name: 'test',
        type: 'sanity.function.sync-tag-invalidate',
        event: {resource: {type: 'dataset', id: '$.resources.test-dataset.resourceId'}},
      })
      expect(errors).toStrictEqual([])
    })
  })
  describe('sad paths', () => {
    test('should return an error if the type is not `sanity.function.sync-tag-invalidate`', () => {
      const errors = functions.validateSyncTagInvalidateFunction({type: 'invalid'})
      expect(errors).toContainEqual({
        type: 'invalid_value',
        message: '`type` must be `sanity.function.sync-tag-invalidate`',
      })
    })
    test('should return an error if event.resource is invalid', () => {
      let errors = functions.validateSyncTagInvalidateFunction({
        name: 'test',
        type: 'sanity.function.sync-tag-invalidate',
        event: {resource: true},
      })
      expect(errors).toContainEqual({
        type: 'invalid_value',
        message: '`event.resource` must be an object',
      })
      errors = functions.validateSyncTagInvalidateFunction({
        name: 'test',
        type: 'sanity.function.sync-tag-invalidate',
        event: {resource: {id: 'proj.dataset'}},
      })
      expect(errors).toContainEqual({
        type: 'invalid_value',
        message: '`event.resource.type` must be "dataset"',
      })
      errors = functions.validateSyncTagInvalidateFunction({
        name: 'test',
        type: 'sanity.function.sync-tag-invalidate',
        event: {resource: {type: 'dataset'}},
      })
      expect(errors).toContainEqual({
        type: 'invalid_format',
        message: '`event.resource.id` must be in the format <projectId>.<datasetName>',
      })
    })
  })
})

describe('validateQueueFunction', () => {
  describe('happy paths', () => {
    test('should accept a valid queue function without any optional properties', () => {
      const errors = functions.validateQueueFunction({
        name: 'test',
        type: 'sanity.function.queue',
      })
      expect(errors).toStrictEqual([])
    })
    test('should accept a queue function that processes messages one at a time, in order', () => {
      const errors = functions.validateQueueFunction({
        name: 'test',
        type: 'sanity.function.queue',
        concurrency: {limit: 1, fifo: true},
      })
      expect(errors).toStrictEqual([])
    })
    test('should accept a valid queue function with custom concurrency', () => {
      const errors = functions.validateQueueFunction({
        name: 'test',
        type: 'sanity.function.queue',
        concurrency: {limit: 5, fifo: true, key: 'event.data.documentId'},
      })
      expect(errors).toStrictEqual([])
    })
    test('should accept a queue function with a document event', () => {
      const errors = functions.validateQueueFunction({
        name: 'test',
        type: 'sanity.function.queue',
        event: {type: 'document', on: ['publish'], filter: "_type == 'post'"},
      })
      expect(errors).toStrictEqual([])
    })
    test('should accept a queue function with a media-library event', () => {
      const errors = functions.validateQueueFunction({
        name: 'test',
        type: 'sanity.function.queue',
        event: {type: 'media-library', on: ['create'], resource: {type: 'media-library', id: 'my-media-library-id'}},
      })
      expect(errors).toStrictEqual([])
    })
    test('should accept a queue function with a sync-tag-invalidate event', () => {
      const errors = functions.validateQueueFunction({
        name: 'test',
        type: 'sanity.function.queue',
        event: {type: 'sync-tag-invalidate', resource: {type: 'dataset', id: 'myProj.myDataset'}},
      })
      expect(errors).toStrictEqual([])
    })
    test('should accept a queue function with a sync-tag-invalidate event and no resource', () => {
      const errors = functions.validateQueueFunction({
        name: 'test',
        type: 'sanity.function.queue',
        event: {type: 'sync-tag-invalidate'},
      })
      expect(errors).toStrictEqual([])
    })
    test('should accept a queue function with a debounce config', () => {
      const errors = functions.validateQueueFunction({
        name: 'test',
        type: 'sanity.function.queue',
        debounce: {window: 30, maxWindow: 300, key: 'event.data._id'},
      })
      expect(errors).toStrictEqual([])
    })
    test('should accept a queue function with a bare debounce duration', () => {
      expect(functions.validateQueueFunction({name: 'test', type: 'sanity.function.queue', debounce: 30})).toStrictEqual([])
      expect(functions.validateQueueFunction({name: 'test', type: 'sanity.function.queue', debounce: '30s'})).toStrictEqual([])
    })
    test('should accept a queue function with maxAttempts', () => {
      expect(functions.validateQueueFunction({name: 'test', type: 'sanity.function.queue', maxAttempts: 1})).toStrictEqual([])
      expect(functions.validateQueueFunction({name: 'test', type: 'sanity.function.queue', maxAttempts: 3})).toStrictEqual([])
    })
    test('should accept a queue function with a throttle config', () => {
      const errors = functions.validateQueueFunction({
        name: 'test',
        type: 'sanity.function.queue',
        throttle: {limit: 100, period: 60, burst: 10, key: 'event.data.tenantId'},
      })
      expect(errors).toStrictEqual([])
    })
  })
  describe('sad paths', () => {
    test('should validate the debounce config of a queue function', () => {
      const errors = functions.validateQueueFunction({
        name: 'test',
        type: 'sanity.function.queue',
        debounce: {window: 1, key: 123},
      })
      expect(errors).toContainEqual({
        type: 'invalid_type',
        message: '`key` must be a string',
      })
    })

    test('should return an error if a queue function debounce window is missing', () => {
      const errors = functions.validateQueueFunction({
        name: 'test',
        type: 'sanity.function.queue',
        debounce: {key: 'event.data._id'},
      })
      expect(errors).toContainEqual({
        type: 'missing_parameter',
        message: '`window` must be provided',
      })
    })

    test('should return an error if the type is not `sanity.function.queue`', () => {
      const errors = functions.validateQueueFunction({type: 'invalid'})
      expect(errors).toContainEqual({
        type: 'invalid_value',
        message: '`type` must be `sanity.function.queue`',
      })
    })
    test('should return an error if event is not an object', () => {
      const errors = functions.validateQueueFunction({
        name: 'test',
        type: 'sanity.function.queue',
        event: 'publish',
      })
      expect(errors).toContainEqual({
        type: 'invalid_type',
        message: '`event` must be an object',
      })
    })
    test('should return an error if event.type is missing', () => {
      const errors = functions.validateQueueFunction({
        name: 'test',
        type: 'sanity.function.queue',
        event: {on: ['publish']},
      })
      expect(errors).toContainEqual({
        type: 'missing_parameter',
        message: '`event.type` is required',
      })
    })
    test('should return an error if event.type is unknown', () => {
      const errors = functions.validateQueueFunction({
        name: 'test',
        type: 'sanity.function.queue',
        event: {type: 'nope'},
      })
      expect(errors).toContainEqual({
        type: 'invalid_value',
        message: '`event.type` must be either `document`, `sync-tag-invalidate`, or `media-library`',
      })
    })
    test('should surface errors from the delegated event validator', () => {
      const errors = functions.validateQueueFunction({
        name: 'test',
        type: 'sanity.function.queue',
        event: {type: 'media-library', on: ['create']},
      })
      expect(errors).toContainEqual({
        type: 'missing_parameter',
        message: '`resource` is required for a media library function',
      })
    })
    test('should validate the concurrency config of a queue function', () => {
      const base = {name: 'test', type: 'sanity.function.queue'}
      expect(functions.validateQueueFunction({...base, concurrency: 5})).toContainEqual({
        type: 'invalid_type',
        message: '`concurrency` must be an object, e.g. `{limit: 5}`',
      })
      expect(functions.validateQueueFunction({...base, concurrency: {limit: 1}})).toContainEqual({
        type: 'invalid_value',
        message:
          'A `concurrency` limit of 1 needs `fifo: true`. Use `concurrency: {limit: 1, fifo: true}` to process messages one at a time, in order, or a limit of at least 2',
      })
    })
    test('should return an error if maxAttempts is not a whole number of at least 1', () => {
      const base = {name: 'test', type: 'sanity.function.queue'}
      expect(functions.validateQueueFunction({...base, maxAttempts: '3'})).toContainEqual({
        type: 'invalid_type',
        message: '`maxAttempts` must be a number',
      })
      for (const maxAttempts of [0, -1, 2.5]) {
        expect(functions.validateQueueFunction({...base, maxAttempts})).toContainEqual({
          type: 'invalid_value',
          message: '`maxAttempts` must be a whole number of at least 1',
        })
      }
    })
    test('should return an error if maxAttempts is more than 100', () => {
      const base = {name: 'test', type: 'sanity.function.queue'}
      expect(functions.validateQueueFunction({...base, maxAttempts: 100})).toStrictEqual([])
      expect(functions.validateQueueFunction({...base, maxAttempts: 101})).toContainEqual({
        type: 'invalid_value',
        message: '`maxAttempts` must be at most 100',
      })
    })
    test('should validate the throttle config of a queue function', () => {
      const errors = functions.validateQueueFunction({
        name: 'test',
        type: 'sanity.function.queue',
        throttle: {limit: 10, period: 60, burst: 11},
      })
      expect(errors).toContainEqual({
        type: 'invalid_value',
        message: '`burst` must be less than or equal to `limit`',
      })
    })
  })
})

describe('validatePubSubFunction', () => {
  describe('happy paths', () => {
    test('should accept a valid event function without any optional properties', () => {
      const errors = functions.validatePubSubFunction({
        name: 'test',
        type: 'sanity.function.pubsub',
      })
      expect(errors).toStrictEqual([])
    })
  })
  describe('sad paths', () => {
    test('should return an error if the type is not `sanity.function.pubsub`', () => {
      const errors = functions.validatePubSubFunction({type: 'invalid'})
      expect(errors).toContainEqual({
        type: 'invalid_value',
        message: '`type` must be `sanity.function.pubsub`',
      })
    })
  })
})

describe('validateDurableFunction', () => {
  describe('happy paths', () => {
    test('should accept a valid durable function without any optional properties', () => {
      const errors = functions.validateDurableFunction({
        name: 'test',
        type: 'sanity.function.durable',
        event: {type: 'document', filter: "_type == 'article'"},
      })
      expect(errors).toStrictEqual([])
    })

    test('should accept a durable function with a schedule event', () => {
      const errors = functions.validateDurableFunction({
        name: 'test',
        type: 'sanity.function.durable',
        event: {type: 'schedule', minute: '0', hour: '9', dayOfMonth: '*', month: '*', dayOfWeek: '*'},
      })
      expect(errors).toStrictEqual([])
    })
  })

  describe('sad paths', () => {
    test('should return an error if the type is not `sanity.function.durable`', () => {
      const errors = functions.validateDurableFunction({type: 'invalid'})
      expect(errors).toContainEqual({
        type: 'invalid_value',
        message: '`type` must be `sanity.function.durable`',
      })
    })

    test('should return an error if the event type is invalid', () => {
      const errors = functions.validateDurableFunction({
        name: 'test',
        type: 'sanity.function.durable',
        event: {type: 'invalid', filter: "_type == 'article'"},
      })
      expect(errors).toContainEqual({
        type: 'invalid_value',
        message: '`event.type` must be either `document`, `sync-tag-invalidate`, or `media-library`',
      })
    })

    test('should return an error if a schedule event is missing a cron field', () => {
      const errors = functions.validateDurableFunction({
        name: 'test',
        type: 'sanity.function.durable',
        event: {type: 'schedule', hour: '9', dayOfMonth: '*', month: '*', dayOfWeek: '*'},
      })
      expect(errors).toContainEqual({
        type: 'missing_parameter',
        message: '`minute` must be provided',
      })
    })

    test('should return an error if a schedule event has an expression', () => {
      const errors = functions.validateDurableFunction({
        name: 'test',
        type: 'sanity.function.durable',
        event: {type: 'schedule', expression: '0 9 * * *'},
      })
      expect(errors).toContainEqual({
        type: 'invalid_property',
        message: 'Cannot specify `expression`. Use `defineDurableFunction` to convert this to explicit fields',
      })
    })

    test('should return an error if durableTimeout is not a number', () => {
      const errors = functions.validateDurableFunction({
        name: 'test',
        type: 'sanity.function.durable',
        durableTimeout: 'invalid',
      })
      expect(errors).toContainEqual({
        type: 'invalid_type',
        message: '`durableTimeout` must be a number',
      })
    })

    test('should return an error if durableTimeout is less than 60 seconds', () => {
      const errors = functions.validateDurableFunction({
        name: 'test',
        type: 'sanity.function.durable',
        durableTimeout: 59,
      })
      expect(errors).toContainEqual({
        type: 'invalid_value',
        message: '`durableTimeout` must be at least 60 seconds',
      })
    })

    test('should return an error if durableTimeout is greater than a year', () => {
      const errors = functions.validateDurableFunction({
        name: 'test',
        type: 'sanity.function.durable',
        durableTimeout: 31_536_001,
      })
      expect(errors).toContainEqual({
        type: 'invalid_value',
        message: '`durableTimeout` must be at most a year',
      })
    })
  })
})

describe('validateDebounceConfig', () => {
  describe('happy paths', () => {
    test('should accept a config with only a window', () => {
      expect(functions.validateDebounceConfig({window: 30})).toStrictEqual([])
    })

    test('should accept a fully specified config', () => {
      expect(functions.validateDebounceConfig({window: 30, maxWindow: 300, key: 'event.data._id'})).toStrictEqual([])
    })

    test('should accept a window at either end of its range', () => {
      expect(functions.validateDebounceConfig({window: 1})).toStrictEqual([])
      expect(functions.validateDebounceConfig({window: 1800})).toStrictEqual([])
    })

    test('should accept a maxWindow at either end of its range', () => {
      expect(functions.validateDebounceConfig({window: 1, maxWindow: 2})).toStrictEqual([])
      expect(functions.validateDebounceConfig({window: 1, maxWindow: 86_400})).toStrictEqual([])
    })

    test('should accept a maxWindow one second greater than the window', () => {
      expect(functions.validateDebounceConfig({window: 1800, maxWindow: 1801})).toStrictEqual([])
    })

    test('should accept a bare number as a window in seconds', () => {
      expect(functions.validateDebounceConfig(30)).toStrictEqual([])
    })

    test('should accept a bare duration string as a window', () => {
      expect(functions.validateDebounceConfig('30s')).toStrictEqual([])
      expect(functions.validateDebounceConfig('5 minutes')).toStrictEqual([])
    })

    test('should accept duration strings for window and maxWindow', () => {
      expect(functions.validateDebounceConfig({window: '5 minutes', maxWindow: '1 hour'})).toStrictEqual([])
      expect(functions.validateDebounceConfig({window: '30s', maxWindow: 300})).toStrictEqual([])
      expect(functions.validateDebounceConfig({window: 30, maxWindow: '1h'})).toStrictEqual([])
    })

    test('should read a unitless duration string as seconds', () => {
      expect(functions.validateDebounceConfig({window: '30', maxWindow: '300'})).toStrictEqual([])
    })
  })

  describe('sad paths', () => {
    test('should return an error if the config is undefined or null', () => {
      const expected = {type: 'invalid_value', message: 'Debounce config must be provided'}
      expect(functions.validateDebounceConfig(undefined)).toContainEqual(expected)
      expect(functions.validateDebounceConfig(null)).toContainEqual(expected)
    })

    test('should return an error if the config is neither a duration nor an object', () => {
      expect(functions.validateDebounceConfig(true)).toContainEqual({
        type: 'invalid_type',
        message: 'Debounce config must be an object',
      })
    })

    test('should return an error if a bare duration cannot be parsed', () => {
      const expected = {type: 'invalid_value', message: '`debounce` must be a valid duration'}
      expect(functions.validateDebounceConfig('invalid')).toContainEqual(expected)
      expect(functions.validateDebounceConfig('')).toContainEqual(expected)
      expect(functions.validateDebounceConfig(Number.POSITIVE_INFINITY)).toContainEqual(expected)
    })

    test('should return an error if a bare duration is out of range', () => {
      const expected = {type: 'invalid_value', message: '`window` must be greater than 1 second'}
      expect(functions.validateDebounceConfig(0)).toContainEqual(expected)
    })

    test('should return an error if window is not provided', () => {
      expect(functions.validateDebounceConfig({key: 'event.data._id'})).toContainEqual({
        type: 'missing_parameter',
        message: '`window` must be provided',
      })
    })

    test('should return an error if maxWindow is provided without a window', () => {
      expect(functions.validateDebounceConfig({maxWindow: 300})).toStrictEqual([
        {type: 'missing_parameter', message: '`window` must be provided'},
      ])
    })

    test('should return an error if window is neither a number nor a string', () => {
      expect(functions.validateDebounceConfig({window: true})).toContainEqual({
        type: 'invalid_type',
        message: '`window` must be a number of seconds or a duration string',
      })
    })

    test('should return an error if the window duration cannot be parsed', () => {
      expect(functions.validateDebounceConfig({window: 'invalid'})).toContainEqual({
        type: 'invalid_value',
        message: '`window` must be a valid duration',
      })
    })

    test('should return an error if window is out of range', () => {
      const expected = {type: 'invalid_value', message: '`window` must be greater than 1 second'}
      expect(functions.validateDebounceConfig({window: 0})).toContainEqual(expected)
    })

    test('should return an error if maxWindow is neither a number nor a string', () => {
      expect(functions.validateDebounceConfig({window: 1, maxWindow: true})).toContainEqual({
        type: 'invalid_type',
        message: '`maxWindow` must be a number of seconds or a duration string',
      })
    })

    test('should return an error if the maxWindow duration cannot be parsed', () => {
      expect(functions.validateDebounceConfig({window: 1, maxWindow: 'invalid'})).toContainEqual({
        type: 'invalid_value',
        message: '`maxWindow` must be a valid duration',
      })
    })

    test('should return an error if maxWindow is out of range', () => {
      const expected = {type: 'invalid_value', message: '`maxWindow` must be greater than 1 second'}
      expect(functions.validateDebounceConfig({window: 1, maxWindow: 0})).toContainEqual(expected)
    })

    test('should return an error if maxWindow is less than window', () => {
      expect(functions.validateDebounceConfig({window: 30, maxWindow: 29})).toContainEqual({
        type: 'invalid_value',
        message: '`maxWindow` must be greater than or equal to `window`',
      })
    })

    test('should accept a maxWindow equal to window', () => {
      expect(functions.validateDebounceConfig({window: 30, maxWindow: 30})).toStrictEqual([])
      expect(functions.validateDebounceConfig({window: '1 minute', maxWindow: 60})).toStrictEqual([])
    })

    test('should compare window and maxWindow after parsing durations, not as written', () => {
      const expected = {type: 'invalid_value', message: '`maxWindow` must be greater than or equal to `window`'}
      // '2 minutes' is longer than '30s' despite sorting before it as a string
      expect(functions.validateDebounceConfig({window: '2 minutes', maxWindow: '30s'})).toContainEqual(expected)
      expect(functions.validateDebounceConfig({window: '10 minutes', maxWindow: 60})).toContainEqual(expected)
      expect(functions.validateDebounceConfig({window: 600, maxWindow: '1 minute'})).toContainEqual(expected)
      // a longer maxWindow written as a string must still pass
      expect(functions.validateDebounceConfig({window: '30s', maxWindow: '2 minutes'})).toStrictEqual([])
    })

    test('should not compare the windows when either one is already invalid', () => {
      expect(functions.validateDebounceConfig({window: 0, maxWindow: 300})).toStrictEqual([
        {type: 'invalid_value', message: '`window` must be greater than 1 second'},
      ])
      expect(functions.validateDebounceConfig({window: 300, maxWindow: 0})).toStrictEqual([
        {type: 'invalid_value', message: '`maxWindow` must be greater than 1 second'},
      ])
    })

    test('should return an error if key is not a string', () => {
      expect(functions.validateDebounceConfig({window: 1, key: 123})).toContainEqual({
        type: 'invalid_type',
        message: '`key` must be a string',
      })
    })

    test('should return an error if key is not an event or context dotted path', () => {
      for (const key of ['', 'document._id', 'event', 'event.', 'event.data.1id', 'event..data', 'context-data.id']) {
        expect(functions.validateDebounceConfig({window: 1, key}), `key ${JSON.stringify(key)}`).toStrictEqual([
          {
            type: 'invalid_format',
            message: '`key` must be a dotted path starting with `event.` or `context.`, e.g. `event.data.documentId`',
          },
        ])
      }
    })

    test('should return an error if key is longer than 256 characters', () => {
      expect(functions.validateDebounceConfig({window: 1, key: `event.${'a'.repeat(251)}`})).toStrictEqual([
        {type: 'invalid_value', message: '`key` must be at most 256 characters'},
      ])
      expect(functions.validateDebounceConfig({window: 1, key: `event.${'a'.repeat(250)}`})).toStrictEqual([])
    })

    test('should report every problem in a config at once', () => {
      expect(functions.validateDebounceConfig({window: 0, maxWindow: 'nope', key: 123})).toStrictEqual([
        {type: 'invalid_value', message: '`window` must be greater than 1 second'},
        {type: 'invalid_value', message: '`maxWindow` must be a valid duration'},
        {type: 'invalid_type', message: '`key` must be a string'},
      ])
    })
  })
})

describe('validateThrottleConfig', () => {
  describe('happy paths', () => {
    test('should accept a config with only limit and period', () => {
      expect(functions.validateThrottleConfig({limit: 10, period: 60})).toStrictEqual([])
    })

    test('should accept a fully specified config', () => {
      expect(functions.validateThrottleConfig({limit: 10, period: 60, burst: 10, key: 'event.data.tenantId'})).toStrictEqual([])
    })

    test('should accept a duration string for period', () => {
      expect(functions.validateThrottleConfig({limit: 10, period: '1 minute'})).toStrictEqual([])
      expect(functions.validateThrottleConfig({limit: 10, period: '30s'})).toStrictEqual([])
    })

    test('should leave rate and period ceilings to the functions service', () => {
      expect(functions.validateThrottleConfig({limit: 10_000, period: 1})).toStrictEqual([])
      expect(functions.validateThrottleConfig({limit: 1, period: '1 day'})).toStrictEqual([])
    })
  })

  describe('sad paths', () => {
    test('should return an error if the config is undefined or null', () => {
      const expected = {type: 'invalid_value', message: 'Throttle config must be provided'}
      expect(functions.validateThrottleConfig(undefined)).toContainEqual(expected)
      expect(functions.validateThrottleConfig(null)).toContainEqual(expected)
    })

    test('should return an error if the config is not an object', () => {
      const expected = {type: 'invalid_type', message: 'Throttle config must be an object'}
      expect(functions.validateThrottleConfig(10)).toContainEqual(expected)
      expect(functions.validateThrottleConfig('1 minute')).toContainEqual(expected)
    })

    test('should return errors if limit and period are not provided', () => {
      expect(functions.validateThrottleConfig({})).toStrictEqual([
        {type: 'missing_parameter', message: '`limit` must be provided'},
        {type: 'missing_parameter', message: '`period` must be provided'},
      ])
    })

    test('should return an error if limit is not a number', () => {
      expect(functions.validateThrottleConfig({limit: '10', period: 60})).toContainEqual({
        type: 'invalid_type',
        message: '`limit` must be a number',
      })
    })

    test('should return an error if limit is not a whole number of at least 1', () => {
      const expected = {type: 'invalid_value', message: '`limit` must be a whole number of at least 1'}
      expect(functions.validateThrottleConfig({limit: 0, period: 60})).toContainEqual(expected)
      expect(functions.validateThrottleConfig({limit: 1.5, period: 60})).toContainEqual(expected)
    })

    test('should return an error if period is neither a number nor a string', () => {
      expect(functions.validateThrottleConfig({limit: 10, period: true})).toContainEqual({
        type: 'invalid_type',
        message: '`period` must be a number of seconds or a duration string',
      })
    })

    test('should return an error if the period duration cannot be parsed', () => {
      expect(functions.validateThrottleConfig({limit: 10, period: 'invalid'})).toContainEqual({
        type: 'invalid_value',
        message: '`period` must be a valid duration',
      })
    })

    test('should return an error if period is not a whole number of seconds of at least 1', () => {
      const expected = {type: 'invalid_value', message: '`period` must be a whole number of seconds, at least 1'}
      expect(functions.validateThrottleConfig({limit: 10, period: 0})).toContainEqual(expected)
      expect(functions.validateThrottleConfig({limit: 10, period: 1.5})).toContainEqual(expected)
      expect(functions.validateThrottleConfig({limit: 10, period: '500ms'})).toContainEqual(expected)
    })

    test('should return an error if burst is not a whole number of at least 1', () => {
      expect(functions.validateThrottleConfig({limit: 10, period: 60, burst: '5'})).toContainEqual({
        type: 'invalid_type',
        message: '`burst` must be a number',
      })
      expect(functions.validateThrottleConfig({limit: 10, period: 60, burst: 0})).toContainEqual({
        type: 'invalid_value',
        message: '`burst` must be a whole number of at least 1',
      })
    })

    test('should return an error if burst is greater than limit', () => {
      expect(functions.validateThrottleConfig({limit: 10, period: 60, burst: 11})).toContainEqual({
        type: 'invalid_value',
        message: '`burst` must be less than or equal to `limit`',
      })
    })

    test('should not compare burst to limit when limit is already invalid', () => {
      expect(functions.validateThrottleConfig({limit: 0, period: 60, burst: 5})).toStrictEqual([
        {type: 'invalid_value', message: '`limit` must be a whole number of at least 1'},
      ])
    })

    test('should return an error if key is not a string', () => {
      expect(functions.validateThrottleConfig({limit: 10, period: 60, key: 123})).toContainEqual({
        type: 'invalid_type',
        message: '`key` must be a string',
      })
    })

    test('should return an error if key is not an event or context dotted path', () => {
      expect(functions.validateThrottleConfig({limit: 10, period: 60, key: 'data.tenantId'})).toStrictEqual([
        {
          type: 'invalid_format',
          message: '`key` must be a dotted path starting with `event.` or `context.`, e.g. `event.data.documentId`',
        },
      ])
    })

    test('should return an error if a key path has non-ASCII property names, as the functions service rejects them', () => {
      const expected = {
        type: 'invalid_format',
        message: '`key` must be a dotted path starting with `event.` or `context.`, e.g. `event.data.documentId`',
      }
      expect(functions.validateThrottleConfig({limit: 10, period: 60, key: 'event.data.vær'})).toStrictEqual([expected])
      expect(functions.validateDebounceConfig({window: 1, key: 'event.data.名前'})).toStrictEqual([expected])
      expect(functions.validateDebounceConfig({window: 1, key: 'event.données.ключ'})).toStrictEqual([expected])
    })

    test('should accept a key path with `$` and `_` in its property names', () => {
      expect(functions.validateThrottleConfig({limit: 10, period: 60, key: 'event.data._id'})).toStrictEqual([])
      expect(functions.validateThrottleConfig({limit: 10, period: 60, key: 'event.data.$ref2'})).toStrictEqual([])
    })

    test('should accept a context key path', () => {
      expect(functions.validateThrottleConfig({limit: 10, period: 60, key: 'context.projectId'})).toStrictEqual([])
    })
  })
})

describe('validateConcurrencyConfig', () => {
  describe('happy paths', () => {
    test('should accept a limit above 1 without fifo', () => {
      expect(functions.validateConcurrencyConfig({limit: 2})).toStrictEqual([])
      expect(functions.validateConcurrencyConfig({limit: 5, fifo: false})).toStrictEqual([])
    })

    test('should accept a limit of 1 with fifo', () => {
      expect(functions.validateConcurrencyConfig({limit: 1, fifo: true})).toStrictEqual([])
    })

    test('should accept fifo with a limit above 1 and a key', () => {
      expect(functions.validateConcurrencyConfig({limit: 5, fifo: true, key: 'event.data.documentId'})).toStrictEqual([])
    })

    test('should accept a key without fifo', () => {
      expect(functions.validateConcurrencyConfig({limit: 5, key: 'context.projectId'})).toStrictEqual([])
    })

    test('should accept a limit of 1000', () => {
      expect(functions.validateConcurrencyConfig({limit: 1000})).toStrictEqual([])
    })
  })

  describe('sad paths', () => {
    test('should return an error if the config is undefined or null', () => {
      const expected = [{type: 'invalid_value', message: '`concurrency` must be provided'}]
      expect(functions.validateConcurrencyConfig(undefined)).toStrictEqual(expected)
      expect(functions.validateConcurrencyConfig(null)).toStrictEqual(expected)
    })

    test('should return an error if the config is not an object', () => {
      const expected = [{type: 'invalid_type', message: '`concurrency` must be an object, e.g. `{limit: 5}`'}]
      expect(functions.validateConcurrencyConfig(5)).toStrictEqual(expected)
      expect(functions.validateConcurrencyConfig('five')).toStrictEqual(expected)
      expect(functions.validateConcurrencyConfig([5])).toStrictEqual(expected)
    })

    test('should return an error if limit is missing', () => {
      expect(functions.validateConcurrencyConfig({fifo: true})).toStrictEqual([
        {type: 'missing_parameter', message: '`concurrency.limit` must be provided'},
      ])
    })

    test('should return an error if limit is not a whole number of at least 1', () => {
      expect(functions.validateConcurrencyConfig({limit: '5'})).toStrictEqual([
        {type: 'invalid_type', message: '`concurrency.limit` must be a number'},
      ])
      for (const limit of [0, -1, 2.5]) {
        expect(functions.validateConcurrencyConfig({limit})).toStrictEqual([
          {type: 'invalid_value', message: '`concurrency.limit` must be a whole number of at least 1'},
        ])
      }
    })

    test('should return an error if limit is more than 1000', () => {
      expect(functions.validateConcurrencyConfig({limit: 1001})).toStrictEqual([
        {type: 'invalid_value', message: '`concurrency.limit` must be at most 1000'},
      ])
    })

    test('should return an error if fifo is not a boolean', () => {
      expect(functions.validateConcurrencyConfig({limit: 1, fifo: 'true'})).toContainEqual({
        type: 'invalid_type',
        message: '`concurrency.fifo` must be a boolean',
      })
    })

    test('should return an error if key is not an event or context dotted path', () => {
      expect(functions.validateConcurrencyConfig({limit: 5, fifo: true, key: 'data.documentId'})).toStrictEqual([
        {
          type: 'invalid_format',
          message: '`key` must be a dotted path starting with `event.` or `context.`, e.g. `event.data.documentId`',
        },
      ])
      expect(functions.validateConcurrencyConfig({limit: 5, fifo: true, key: 'event.data.vær'})).toHaveLength(1)
    })

    test('should return an error for a limit of 1 without fifo', () => {
      const expected = [
        {
          type: 'invalid_value',
          message:
            'A `concurrency` limit of 1 needs `fifo: true`. Use `concurrency: {limit: 1, fifo: true}` to process messages one at a time, in order, or a limit of at least 2',
        },
      ]
      expect(functions.validateConcurrencyConfig({limit: 1})).toStrictEqual(expected)
      expect(functions.validateConcurrencyConfig({limit: 1, fifo: false})).toStrictEqual(expected)
    })

    test('should return an error for fifo with a limit above 1 and no key', () => {
      expect(functions.validateConcurrencyConfig({limit: 5, fifo: true})).toStrictEqual([
        {
          type: 'invalid_value',
          message:
            '`concurrency.fifo` with a limit above 1 needs a `key`, or messages are still processed one at a time. Add a `key`, or use a limit of 1',
        },
      ])
    })
  })
})
