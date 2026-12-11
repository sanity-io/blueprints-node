import type {WorkspaceSchemaInput} from '@sanity/cli-build/_internal/manifest'
import type {ConfigEnv, InlineConfig} from 'vite'
import type {BlueprintProjectResourceLifecycle, BlueprintResource, BlueprintResourceLifecycleConfig, ResourceRef} from '../index.js'
import type {StudioResourceType} from './resource-types.js'

/**
 * Custom Vite configuration for the Studio so it can be changed and extended.
 * This type matches the type in @sanity/cli-core and must continue to remain compatible.
 *
 * This feature is subject to breaking changes.
 * @beta
 * @category Resource Types
 */
export type UserViteConfig = ((config: InlineConfig, env: ConfigEnv) => InlineConfig | Promise<InlineConfig>) | InlineConfig

/**
 * The set of valid application visibilities.
 *
 * This feature is subject to breaking changes.
 * @beta
 * @category Resource Types
 */
export const APPLICATION_VISIBILITIES = ['default', 'unlisted', 'disabled'] as const

/**
 * The visibility of the studio in the dashboard.
 *
 * This feature is subject to breaking changes.
 * @beta
 * @category Resource Types
 */
export type ApplicationVisibility = (typeof APPLICATION_VISIBILITIES)[number]

/**
 * A workspace definition extracted from a studio's configuration during the build.
 *
 * This feature is subject to breaking changes.
 * @beta
 * @category Resource Types
 */
export type StudioWorkspace = {
  /** The project ID of the workspace */
  projectId: string
  /** The dataset of the workspace */
  dataset: string
  /** The ID of the deployed schema descriptor for the workspace */
  schemaDescriptorId: string
  /** The workspace name */
  name: string
  /** The workspace title */
  title: string | undefined
  /** The workspace subtitle */
  subtitle: string | undefined
  /** The workspace base path */
  basePath: string | undefined
  /** The workspace icon */
  icon: string | undefined
}

/**
 * Represents a Studio resource.
 *
 * This feature is subject to breaking changes.
 * @see https://www.sanity.io/docs/studio
 * @beta
 * @category Resource Types
 */
export interface BlueprintStudioResource extends BlueprintResource<BlueprintProjectResourceLifecycle> {
  type: StudioResourceType

  /** The relative location of the studio directory. */
  root: string

  /**
   * The project ID of the project that contains your Studio.
   *
   * The `project` attribute must be defined if your blueprint is scoped to an organization.
   */
  project?: string

  /** The slug to be used in the studio hostname. Must match `^[a-z0-9]([a-z0-9-]*[a-z0-9])?$`. */
  slug: string

  /** Title for the studio. */
  title: string

  /**
   * Path to the icon image, relative to `root`. Uploaded on every deploy; omitting it removes the icon.
   * PNG, JPEG, BMP, GIF, TIFF, SVG, WebP, HEIF or AVIF, up to 5 MB.
   */
  icon?: string

  /** Dashboard visibility */
  visibility?: ApplicationVisibility

  /**
   * Auto update settings for the studio.
   */
  autoUpdates: {
    /** Whether auto updates are enabled for the studio */
    enabled: boolean

    /** What "version"/"channel" to use for auto updates */
    version?: string // 'next', 'stable', 'latest' or a semantic version (e.g., "1.2.3", "2.0.0-beta.1")
  }

  /** Whether or not to minify the source code. Defaults to true. */
  minify?: boolean

  /** Whether or not to configure the reactCompiler. Defaults to false. */
  reactCompiler?: boolean

  /** Whether or not to generate source maps. Defaults to false. */
  sourceMap?: boolean

  /**
   * Custom Vite configuration for the Studio so it can be changed and extended.
   * Install vite to dev dependencies to get detailed type information.
   */
  vite?: UserViteConfig

  /** Schema inputs extracted from the studio's schema definition. */
  schemaInputs?: WorkspaceSchemaInput[]

  /** Workspaces extracted from the studio's configuration. */
  workspaces?: StudioWorkspace[]

  /** Module federation manifest */
  mfManifest?: Record<string, unknown>

  /** The local version of `sanity` at deployment. Populated during deployment. */
  version?: string
}

/**
 * Configuration for a Studio resource.
 * @see https://www.sanity.io/docs/studio
 * @beta
 * @category Resource Types
 * @interface
 */
export interface BlueprintStudioConfig
  extends Omit<
    BlueprintStudioResource,
    'type' | 'slug' | 'title' | 'autoUpdates' | 'schemaInputs' | 'workspaces' | 'mfManifest' | 'version' | 'project' | 'lifecycle'
  > {
  /**
   * The slug to be used in the studio hostname. Must match `^[a-z0-9]([a-z0-9-]*[a-z0-9])?$`.
   *
   * Defaults to the name of the resource.
   * Set `slug` explicitly if the resource name is not a valid hostname.
   */
  slug?: string

  /** Title for the studio. Defaults to the name of the resource. */
  title?: string

  /**
   * The project that contains the Studio: a project resource from {@link defineProject} or {@link referenceProject}, or a
   * project ID.
   *
   * The `project` attribute must be defined if your blueprint is scoped to an organization.
   */
  project?: string | ResourceRef<'sanity.project'>

  /** How deploys and destroys treat the resource, and which resources it depends on */
  lifecycle?: BlueprintResourceLifecycleConfig<BlueprintProjectResourceLifecycle>

  /**
   * Auto update settings for the studio. Defaults to `{enabled: true}`.
   */
  autoUpdates?: {
    /** Whether auto updates are enabled for the studio. Defaults to true. */
    enabled?: boolean

    /** What "version"/"channel" to use for auto updates */
    version?: string // 'next', 'stable', 'latest' or a semantic version (e.g., "1.2.3", "2.0.0-beta.1")
  }
}
