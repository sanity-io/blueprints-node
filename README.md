# `@sanity/blueprints`

> [!IMPORTANT]
> This package is currently in beta and may change. Refer to the [CHANGELOG](./CHANGELOG.md) for details.

TypeScript helpers for defining and validating [Sanity Blueprints](https://www.sanity.io/docs/blueprints) — declarative infrastructure-as-code for your Sanity project.

## Installation

```bash
npm install @sanity/blueprints
```

## Usage

A blueprint is a module that declares the Sanity resources your project needs. Export it as the default from your blueprint file:

```ts
import {
  defineBlueprint,
  defineCorsOrigin,
  defineDocumentFunction,
  defineDocumentWebhook,
  defineRobotToken,
  defineRole,
  defineWorkflow,
} from '@sanity/blueprints'

export default defineBlueprint({
  resources: [
    defineCorsOrigin({
      name: 'localhost-origin',
      origin: 'http://localhost:3333',
      allowCredentials: true,
    }),

    defineDocumentFunction({
      name: 'on-publish',
      event: {
        on: ['create', 'update'],
        filter: "_type == 'product'",
        projection: '{_id, title, slug}',
      },
    }),

    defineDocumentWebhook({
      name: 'server-webhook',
      url: 'https://api.example.com/webhooks/sanity',
      on: ['create', 'update'],
      dataset: 'production',
      apiVersion: 'v2026-01-01',
    }),

    defineRobotToken({
      name: 'ci-robot',
      memberships: [
        {
          project: 'your-project-id',
          roleNames: ['developer'],
        },
      ],
    }),
  ],
})
```

## Available resources

| Definer                           | Description                                                                 |
| --------------------------------- | --------------------------------------------------------------------------- |
| `defineBlueprint`                 | Top-level blueprint module containing resources                             |
| `defineDocumentFunction`          | Function triggered by document events                                       |
| `defineMediaLibraryAssetFunction` | Function triggered by media library events                                  |
| `defineContentResource` β         | Content resource as in the Manage UI, made from document types and a filter |
| `defineContextKnowledgeBase` β    | Context knowledge base that agents draw on                                  |
| `defineContextMcpEndpoint` β      | Context MCP endpoint that serves knowledge bases and a dataset to agents    |
| `defineCorsOrigin` β              | CORS origin allowing browser requests to your project                       |
| `defineDocumentWebhook` β         | Webhook triggered by document changes                                       |
| `definePermission` β              | Custom permission that roles can grant, in the Access API shape             |
| `defineRole` β                    | Custom role with permissions                                                |
| `defineRobotToken` β              | Robot token for automated access                                            |

Each definer validates its input at call time and returns a typed resource object. See the [reference docs](https://reference.sanity.io/_sanity/blueprints) for full configuration details and additional resource types.

## Looking up deployed resources in studios and apps

Studios and apps that are deployed with a blueprint can look up the IDs and names of its resources with `@sanity/blueprints/discovery`, using the names the resources have in the blueprint:

```ts
import {resources} from '@sanity/blueprints/discovery'
import {defineConfig} from 'sanity'

export default defineConfig({
  projectId: resources.project('my-project'),
  dataset: resources.dataset('production'),
})
```

Each lookup throws if the resource is missing. Lookups are available for `project`, `dataset`, `cors`, `role` and `studio`.

Discovery is for studio and app code. Inside the blueprint, pass the resource itself to the option that needs it, or use `reference()` for options that take any string.

## Reading a blueprint and its Stack

The Sanity CLI handles this for you. For scripts and tools, `@sanity/blueprints/resolve` reads a local blueprint and its deployed Stack.

```ts
import {readBlueprint, readStack} from '@sanity/blueprints/resolve'

const blueprint = await readBlueprint()

blueprint.path // '/path/to/project/sanity.blueprint.ts'
blueprint.resourcesByName['production-dataset']?.type // 'sanity.project.dataset'
blueprint.stackId // 'ST-abc123'

const {stack, resourcesByName, values} = await readStack({token: process.env.SANITY_AUTH_TOKEN})

stack.name // the Stack's name
resourcesByName['my-function']?.externalId // a function's external ID
values['production-dataset']?.name // the deployed dataset's name
```

See the [reference docs](https://reference.sanity.io/_sanity/blueprints) for options.
