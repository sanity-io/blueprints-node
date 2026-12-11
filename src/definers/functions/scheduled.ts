import type {BlueprintScheduledFunctionConfig, BlueprintScheduledFunctionResource} from '../../index.js'
import {defineFunction} from './function.js'

/**
 * Defines a function that is triggered on a schedule.
 * Supports cron expressions or natural language schedules.
 *
 * @remarks
 * The `event.expression` field accepts standard cron expressions or natural language:
 * `'every 15 minutes'`, `'weekdays at 8am'`, `'fridays in the evening'`,
 * `'mon, wed, fri at 9am'`, `'first of the month at noon'`
 *
 * @example
 * ```ts
 * defineScheduledFunction({
 *   name: 'daily-cleanup',
 *   event: {expression: '0 9 * * *'},
 * })
 * ```
 *
 * @example Explicit cron fields
 * ```ts
 * defineScheduledFunction({
 *   name: 'daily-cleanup',
 *   event: {minute: '0', hour: '9', dayOfMonth: '*', month: '*', dayOfWeek: '*'},
 * })
 * ```
 *
 * @example Natural language schedule
 * ```ts
 * defineScheduledFunction({
 *   name: 'daily-cleanup',
 *   event: {expression: 'every day at 9am'},
 * })
 * ```
 * @param functionConfig The configuration for the scheduled function
 * @public
 * @category Definers
 * @expandType BlueprintScheduledFunctionConfig
 * @returns The validated scheduled function resource
 */
export function defineScheduledFunction(functionConfig: BlueprintScheduledFunctionConfig): BlueprintScheduledFunctionResource {
  const {timezone, ...rest} = functionConfig
  return defineFunction({...rest, event: {...functionConfig.event, type: 'schedule', ...(timezone && {timezone})}})
}

/**
 * @deprecated Define scheduled functions using `defineScheduledFunction` instead
 * @hidden
 */
export function defineScheduleFunction(functionConfig: BlueprintScheduledFunctionConfig): BlueprintScheduledFunctionResource {
  return defineScheduledFunction(functionConfig)
}
