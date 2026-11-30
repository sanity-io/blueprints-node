import {referenceDataset} from '../definers/datasets.js'
import {referenceProject} from '../definers/projects.js'
import {referenceResource} from '../definers/resources.js'
import {referenceRobotToken} from '../definers/robot-tokens.js'
import type {BlueprintResource} from '../types/resources.js'
import {DatasetHandle} from './dataset.js'
import {ProjectHandle} from './project.js'
import {ResourceHandle} from './resource.js'
import {RobotTokenHandle} from './robot-token.js'

/**
 * A handle that allows callers to build cross-stack references.
 * @public
 * @beta
 * @category Builder
 */
export class StackHandle {
  #stackIdOrName: string

  #resources: BlueprintResource[]

  constructor(stackIdOrName: string, resources: BlueprintResource[]) {
    this.#stackIdOrName = stackIdOrName
    this.#resources = resources
  }

  /** References a dataset in this stack. See {@link referenceDataset}. */
  dataset(name: string, localName?: string): DatasetHandle {
    this.#resources.push(referenceDataset({name, stack: this.#stackIdOrName, localName}))

    return new DatasetHandle(localName ?? name)
  }

  /** References a project in this stack. See {@link referenceProject}. */
  project(name: string, localName?: string): ProjectHandle {
    this.#resources.push(referenceProject({name, stack: this.#stackIdOrName, localName}))

    return new ProjectHandle(localName ?? name, this.#resources)
  }

  /** References a resource in this stack. See {@link referenceResource}. */
  resource(name: string, type: string, localName?: string): ResourceHandle {
    this.#resources.push(referenceResource({name, type, stack: this.#stackIdOrName, localName}))

    return new ResourceHandle(localName ?? name, type)
  }

  /** References a robot token in this stack. See {@link referenceRobotToken}. */
  robotToken(name: string, localName?: string): RobotTokenHandle {
    this.#resources.push(referenceRobotToken({name, stack: this.#stackIdOrName, localName}))

    return new RobotTokenHandle(localName ?? name)
  }
}
