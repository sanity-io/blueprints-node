import {describe, expect, test} from 'vitest'
import {defineBlueprint, defineProjectRole, defineRobotToken, defineRole} from '../../../src/index.js'

const roleConfig = {name: 'ci-role', title: 'CI', appliesToRobots: true, appliesToUsers: false, permissions: []}

describe('project scope', () => {
  test('defineRole sets the resource type and ID from `project`', () => {
    expect(defineRole({...roleConfig, project: 'abc123'})).toMatchObject({resourceType: 'project', resourceId: 'abc123'})
  })

  test('defineRole without `project` is scoped to the blueprint', () => {
    const role = defineRole(roleConfig)
    expect(role).not.toHaveProperty('resourceType')
    expect(role).not.toHaveProperty('resourceId')
  })

  test('defineProjectRole still scopes the role to the project', () => {
    expect(defineProjectRole('abc123', roleConfig)).toStrictEqual(defineRole({...roleConfig, project: 'abc123'}))
  })

  test('defineRobotToken sets the resource type and ID from `project`', () => {
    const robot = defineRobotToken({name: 'ci-robot', project: 'abc123', memberships: [{project: 'abc123', roleNames: ['editor']}]})
    expect(robot).toMatchObject({resourceType: 'project', resourceId: 'abc123'})
    expect(robot.memberships).toStrictEqual([{resourceType: 'project', resourceId: 'abc123', roleNames: ['editor']}])
  })

  test('reports `project` combined with `resourceType` or `resourceId`', () => {
    const robot = defineRobotToken({
      name: 'ci-robot',
      project: 'abc123',
      resourceType: 'project',
      resourceId: 'abc123',
      memberships: [{project: 'abc123', resourceId: 'abc123', resourceType: 'project', roleNames: ['editor']}],
    })
    expect(() => defineBlueprint({resources: [robot]})).toThrow(
      [
        "`ci-robot`: Robot token `project` can't be combined with `resourceType` or `resourceId`",
        "`ci-robot`: Membership `project` can't be combined with `resourceType` or `resourceId`",
      ].join('\n'),
    )
  })
})
