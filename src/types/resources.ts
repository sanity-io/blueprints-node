/**
 * Define deployment behaviour once the policy has been deployed. The following behaviours are allowed:
 *
 *  - **retain** If a stack is destroyed, the resource is detached from the stack and will not be destroyed. If the resource is removed from the blueprint, deployment will fail.
 *  - **replace** if a stack is deployed, the resource will be destroyed and created instead of performing an update. If the resource is removed from the blueprint, it will be destroyed. If the stack is destroyed, the resource will be destroyed.
 *  - **allow** if a stack is destroyed, the resource will be destroyed along with it. If the resource is removed it will be destroyed
 *  - **protect** if a stack is deployed the resource will not be updated. If the resource is removed from the blueprint or the stack is destroyed, deployment will fail.
 * @category Blueprint Internals
 */
export type BlueprintResourceDeletionPolicy = 'allow' | 'retain' | 'replace' | 'protect'

/**
 * An ownership action that will cause the referenced resource to be attached to the current stack.
 * @category Blueprint Internals
 */
export interface BlueprintOwnershipAttachAction {
  type: 'attach'
  /** The identifier of the resource to be attached to the current stack */
  id: string
}
/**
 * An ownership action that will cause the referenced resource to be detached from the current stack.
 * @category Blueprint Internals
 */
export interface BlueprintOwnershipDetachAction {
  type: 'detach'
}
/**
 * An ownership action that will cause the resource to be read during deployment so it can be referenced
 * by other resources. Note that referenced resources must be in the same project or organization as the
 * current stack.
 * @category Blueprint Internals
 */
export interface BlueprintOwnershipReferenceAction {
  type: 'reference'
  /** The name or id of the stack where the resource is attached */
  stack: string
  /** The name of the resource to be referenced */
  name: string
}
/**
 * A union of all possible ownership actions.
 * @category Blueprint Internals
 * @expand
 */
export type BlueprintOwnershipAction = BlueprintOwnershipAttachAction | BlueprintOwnershipDetachAction | BlueprintOwnershipReferenceAction

/**
 * An ownership action that will cause the referenced project-contained resource to be attached to the current stack.
 * @category Blueprint Internals
 */
export interface BlueprintProjectOwnershipAttachAction extends BlueprintOwnershipAttachAction {
  /** The identifier of the project for resources contained in a project */
  projectId: string
}
/**
 * A union of all possible ownership actions for resources belonging to projects.
 * @category Blueprint Internals
 * @expand
 */
export type BlueprintProjectOwnershipAction =
  | BlueprintProjectOwnershipAttachAction
  | BlueprintOwnershipDetachAction
  | BlueprintOwnershipReferenceAction

/**
 * Defines the lifcycle policy for this resource.
 * @category Blueprint Internals
 */
export interface BlueprintResourceLifecycle {
  deletionPolicy?: BlueprintResourceDeletionPolicy

  ownershipAction?: BlueprintOwnershipAction

  /**
   * Declares a dependency on another resource or list of resources in the blueprint.
   * The referenced resources will be deployed before this one.
   *
   * The values must be resource references starting with `$.resources.` followed by the name of
   * the resources this resource depends on.
   *
   * @example
   * ```ts
   * // single dependency
   * lifecycle: {
   *   dependsOn: '$.resources.my-dataset',
   * }
   *
   * // multiple dependencies
   * lifecycle: {
   *   dependsOn: ['$.resources.my-project', '$.resources.my-dataset'],
   * }
   * ```
   */
  dependsOn?: string | string[]
}

/**
 * Defines the lifcycle policy for this resource.
 * @category Blueprint Internals
 * @experimental
 */
export interface BlueprintProjectResourceLifecycle extends BlueprintResourceLifecycle {
  ownershipAction?: BlueprintProjectOwnershipAction
}

/**
 * The `lifecycle` options that definers accept. They are the same as the resource {@link BlueprintResourceLifecycle},
 * except that `dependsOn` also takes the resources themselves.
 * @category Blueprint Internals
 * @interface
 */
export type BlueprintResourceLifecycleConfig<Lifecycle extends BlueprintResourceLifecycle = BlueprintResourceLifecycle> = Omit<
  Lifecycle,
  'dependsOn'
> & {
  /**
   * Declares a dependency on another resource or list of resources in the blueprint.
   * The referenced resources will be deployed before this one.
   *
   * Takes the resources that definers return, or references starting with `$.resources.` followed by the name of the
   * resource. Other options that reference a resource already create a dependency on it, so this is only needed when
   * nothing else does.
   *
   * @example
   * ```ts
   * const dataset = defineDataset({name: 'production'})
   *
   * defineStudio({
   *   name: 'studio',
   *   root: 'studio',
   *   lifecycle: {dependsOn: [dataset]},
   * })
   * ```
   */
  dependsOn?: string | ResourceRef | Array<string | ResourceRef>
}

/**
 * A resource that options of other resources can reference: the resource that a definer such as {@link defineProject}
 * returns, or a resource in another stack from a referencer such as {@link referenceProject}.
 *
 * Options that take a `ResourceRef` also take a string, such as a `$.resources.<name>` reference or an ID.
 * The definer turns the resource into a `$.resources.<name>` reference.
 * @typeParam Type The type of the resource, for example `sanity.project`
 * @category Blueprint Internals
 */
export interface ResourceRef<Type extends string = string> {
  /** The type of the resource, for example `sanity.project` */
  type: Type
  /** The name of the resource in the blueprint */
  name: string
}

/**
 * A resource in another stack, as returned by referencers such as {@link referenceProject}. Add it to the `resources` of
 * the blueprint, and pass it to the options that reference it.
 * @typeParam Type The type of the resource, for example `sanity.project`
 * @category Blueprint Internals
 */
export interface BlueprintCrossStackReferenceResource<Type extends string = string> extends BlueprintResource {
  type: Type
  lifecycle: {ownershipAction: BlueprintOwnershipReferenceAction}
}

/**
 * The base type for all resources.
 * @category Blueprint Internals
 */
export interface BlueprintResource<Lifecycle extends BlueprintResourceLifecycle = BlueprintResourceLifecycle> {
  /** The type of the resource. e.g. 'sanity.project.webhook' */
  type: string
  /** The name of the resource. Unique within the blueprint. e.g. 'sync-webhook' */
  name: string
  /**
   * Defines the lifcycle policy for this resource.
   * @experimental
   * @hidden
   */
  lifecycle?: Lifecycle
}

/**
 * The configuration for referencing a resource in another stack.
 * @category Blueprint Internals
 */
export interface BlueprintCrossStackReferenceConfig {
  /** The name of the resource in the other stack */
  name: string
  /** The name or id of the stack being referenced */
  stack: string
  /** The local name of the resource, defaults to the name of the other resource */
  localName?: string
}

/**
 * The configuration for referencing a resource in another stack including the type of resource.
 * @category Blueprint Internals
 */
export interface BlueprintCrossStackReferenceResourceConfig<Type extends string = string> extends BlueprintCrossStackReferenceConfig {
  /** The type of resource being referenced (e.g. `sanity.project`) */
  type: Type
}
