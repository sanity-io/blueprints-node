import {describe, expect, test} from 'vitest'
import {defineBlueprint, defineProject, defineProjectRole, defineRobotToken, defineRole} from '../../../src/index.js'

const project = defineProject({name: 'my-project'})
const roleConfig = {name: 'ci-role', title: 'CI', appliesToRobots: true, appliesToUsers: false, permissions: []}

describe('project scope', () => {
  test('defineRole sets the resource type and ID from `project`', () => {
    expect(defineRole({...roleConfig, project})).toMatchObject({resourceType: 'project', resourceId: '$.resources.my-project'})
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
    const robot = defineRobotToken({name: 'ci-robot', project, memberships: [{project, roleNames: ['editor']}]})
    expect(robot).toMatchObject({resourceType: 'project', resourceId: '$.resources.my-project'})
    expect(robot.memberships).toStrictEqual([{resourceType: 'project', resourceId: '$.resources.my-project', roleNames: ['editor']}])
  })

  test('reports `project` combined with `resourceType` or `resourceId`', () => {
    const robot = defineRobotToken({
      name: 'ci-robot',
      project,
      resourceType: 'project',
      resourceId: 'abc123',
      memberships: [{project, resourceId: 'abc123', resourceType: 'project', roleNames: ['editor']}],
    })
    expect(() => defineBlueprint({resources: [project, robot]})).toThrow(
      [
        "`ci-robot`: Robot token `project` can't be combined with `resourceType` or `resourceId`",
        "`ci-robot`: Membership `project` can't be combined with `resourceType` or `resourceId`",
      ].join('\n'),
    )
  })
})
