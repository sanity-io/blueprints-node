# AGENTS.md - Coding Agent Guidelines for @sanity/blueprints

## Project Overview

TypeScript library providing helper methods and type definitions for Sanity Blueprints.
ESM-only package. Node.js >=22 required.

## Commands

### Build

```bash
npm run build        # Clean dist/ and compile TypeScript
npm run typecheck    # Type check without emitting
```

### Lint & Format

```bash
npm run lint         # Check with Biome (linting + formatting)
npm run lint:write   # Auto-fix lint/format issues
```

### Test

```bash
npm test                        # Full suite: typecheck + unit + integration + lint
npm run test:unit               # Unit tests only (with typecheck)
npm run test:integration        # Integration tests (in test/integration/)
npm run coverage                # Unit tests with coverage report

# Single test file:
npx vitest run test/unit/validation/cors.test.ts

# Single test by name pattern:
npx vitest run -t "should return an error if config is falsey"

# Watch mode:
npx vitest test/unit/validation/cors.test.ts
```

## Project Structure

```
src/
  index.ts              # Barrel exports (all public API)
  types/                # Type definitions (interfaces, type aliases)
  validation/           # Validation functions (return BlueprintError[])
  definers/             # Builder functions (defineX pattern)
  utils/                # Internal utilities
test/
  unit/                 # Unit tests (mirrors src/ structure)
  integration/          # Integration tests (separate package)
```

## Code Style

### Formatting (Biome)

- **Indentation**: 2 spaces
- **Quotes**: Single quotes
- **Semicolons**: None (omit)
- **Trailing commas**: Always
- **Bracket spacing**: None `{foo}` not `{ foo }`
- **Line width**: 140 chars

### Imports

- Use `.js` extension for local imports: `from '../index.js'`
- Use `type` keyword for type-only imports: `import type {Foo} from './foo.js'`
- Biome auto-organizes imports on save
- `src/discovery/` runs in the browser. Only import into it from `src/types/resource-types.ts`, and keep that file free of imports. The resource types and the main entry pull in Vite and Node types, so `tsconfig.discovery.json` would no longer catch Node-only code

### TypeScript

- **Very strict mode**: `strict` (default-on since TS 6) plus `noImplicit*`, `noUnused*`
- No `@ts-ignore` or `as any` without exhausting proper type solutions
- Prefer `satisfies` over type assertions for shape validation
- Use `verbatimModuleSyntax` (explicit `type` imports required)
- Target: ES2024

### Naming Conventions

- **Functions/variables**: camelCase (`validateResource`, `corsResource`)
- **Types/interfaces**: PascalCase with `Blueprint` prefix (`BlueprintResource`, `BlueprintError`)
- **Type aliases**: PascalCase (`WebhookTrigger`, `BlueprintResourceDeletionPolicy`)
- **Test files**: `*.test.ts` matching source structure

### Functions

#### Validation Functions

Return `BlueprintError[]` (never throw). Collect all errors:

```typescript
export function validateFoo(config: unknown): BlueprintError[] {
  if (!config) return [{type: 'invalid_value', message: 'config must be provided'}]
  if (typeof config !== 'object') return [{type: 'invalid_type', message: 'config must be an object'}]

  const errors: BlueprintError[] = []
  // ... validate fields, push errors
  return errors
}
```

Error types: `invalid_value`, `invalid_type`, `missing_parameter`, `invalid_format`

#### Definer Functions

Use `defineX` pattern. Always validate:

```typescript
export function defineX(config: XConfig): XResource {
  const resource: XResource = {...config, type: 'sanity.project.x'}
  runValidation(resource, () => validateX(resource))
  return resource
}
```

### JSDoc / TypeDoc

This project generates documentation with TypeDoc. All public exports must have thorough JSDoc. When creating or modifying definers and types, always update their JSDoc to match these conventions.

> **Temporary workaround**: TypeDoc is deliberately not in `devDependencies`. TypeDoc 0.28.x does not support TypeScript 7 (the native compiler ships no JS API, and npm cannot nest the conflicting `typescript` peer next to our v7), so the `docs:typedoc` script runs it via `npx` with a TypeScript 6 sidecar. Once TypeDoc releases support for TypeScript 7 (tracked in [TypeStrong/typedoc#3098](https://github.com/TypeStrong/typedoc/issues/3098)), move `typedoc` back into `devDependencies` and restore the script to `typedoc --options typedoc.json`.

#### Categories

- Give every public export a `@category`. Add a new category to `categoryOrder` in `typedoc.json`.
- Put `@categoryDescription` in the entry point's module comment: `@packageDocumentation` in `src/index.ts`, `@module` in `src/resolve/index.ts` and `src/discovery/index.ts`. TypeDoc ignores it in any other comment.

#### Release stages and visibility

| Stage              | Tags               | Stage message                  |
| ------------------ | ------------------ | ------------------------------ |
| Stable             | `@public`          | none                           |
| Beta               | `@public` `@beta`  | on definers and resource types |
| Alpha (not public) | `@alpha` `@hidden` | on definers and resource types |

Rules:

- `@public`, `@beta`, `@alpha`, `@hidden`, `@interface` and `@expand` are TypeDoc modifier tags. Never write text after them. TypeDoc appends that text to the block tag before it (for example `@param`, `@see` or `@category`).
- Write the stage message as its own paragraph directly after the summary. Example: "Deploying Studios via Blueprints is experimental. This may be subject to breaking changes."
- Config types get the stage tag but no stage message. `@expandType` inlines the Config type into the definer page, so a message there shows twice.
- Stage tags do not cascade to properties (`cascadedModifierTags: []` in `typedoc.json`). Tag each exported type.
- To hide or unhide a definer, change its Config, Resource and supporting types too. A visible type must not reference a hidden type.
- Export every type that a public type references from `src/index.ts`. Otherwise TypeDoc warns that the type "is referenced by ... but not included in the documentation".

#### Definer functions

````typescript
/**
 * Brief one-line summary
 *
 * Deploying Xs via Blueprints is experimental. This feature is stabilizing but may still be subject to breaking changes.
 *
 * @remarks
 * Extended details (only when the summary needs elaboration).
 *
 * @example
 * ```ts
 * defineX({
 *   name: 'my-resource',
 *   // minimal required fields
 * })
 * ```
 *
 * @example Advanced usage
 * ```ts
 * defineX({
 *   name: 'my-resource',
 *   // all fields, cross-resource references, etc.
 * })
 * ```
 * @param parameters Description
 * @public
 * @beta
 * @category Definers
 * @expandType BlueprintXConfig
 * @returns Description
 */
````

Rules:

- The first `@example` must be **untitled**. It should show minimal required fields including `name`.
- Additional `@example` blocks must have a **title**. Use these for advanced usage, cross-resource references (`$.resources.*`), or kitchen-sink all-options examples.
- Use `@expandType TypeName` to inline the parameter type in the docs (requires a named Config type).
- Use `@remarks` only when the summary needs a longer explanation (e.g. `defineScheduledFunction`). Put code in `@example` blocks, not in the summary or `@remarks`.
- Every example must typecheck and run against the definer without validation errors: include all required fields, declare no free variables (use literals such as `'my-project-id'`), and use only real permission and role names. `test/unit/definers/examples.test.ts` enforces this for every definer that is not `@hidden`.
- A `$.resources.<name>` reference resolves to the referenced provider's primary identifier: a role gives its `name`, a robot token gives its `token`.

#### Config types (definer parameter types)

```typescript
/**
 * Brief description
 * @see https://link-to-docs
 * @beta
 * @category Resource Types
 * @interface
 */
export type BlueprintXConfig = Omit<BlueprintXResource, 'type'> & {
  /**
   * Field description
   * @defaultValue fallback value or description
   */
  optionalField?: string
}
```

Rules:

- Use `@interface` on type aliases that use `Omit` or intersections so TypeDoc flattens them into a readable property list.
- Use `@expand` on small types/interfaces (e.g. `RobotTokenMembership`) so they are inlined where referenced.
- Use `@defaultValue` (not `@default`) on optional properties that have defaults set by the definer. This renders distinctly in the TypeDoc HTML output.
- Match visibility tags (`@public`, `@beta`, `@alpha`, `@hidden`, `@internal`) between the Config type and its definer.

### Error Handling

- Validation functions return error arrays, never throw
- Definers call `runValidation(resource, () => validateX(resource))` on the object they return. It records the errors against that object instead of throwing.
- Don't keep validation state at module level. `defineBlueprint` reports the recorded errors for the resources it is given, prefixed with the resource name, and throws them as one Error.

## Tests

### Structure

Use Vitest with `describe`/`test` (not `it`):

```typescript
import {describe, expect, test} from 'vitest'
import {validateFoo} from '../../../src/index.js'

describe('validateFoo', () => {
  test('should return an error if config is falsey', () => {
    const errors = validateFoo(undefined)
    expect(errors).toContainEqual({
      type: 'invalid_value',
      message: 'config must be provided',
    })
  })
})
```

### Mocking

```typescript
import {afterEach, vi} from 'vitest'

vi.mock(import('../../../src/index.js'), async (importOriginal) => {
  const original = await importOriginal()
  return {...original, validateX: vi.fn(() => [])}
})

afterEach(() => vi.resetAllMocks())
```

### Assertions

- `expect(x).toStrictEqual(y)` for exact equality
- `expect(errors).toContainEqual({...})` for error checking
- `expect(() => fn()).toThrow(/pattern/)` for thrown errors

## Adding New Resource Types

1. **Types** (`src/types/newresource.ts`):
   - Define `BlueprintNewResourceResource extends BlueprintResource` (output type)
   - Define `BlueprintNewResourceConfig` (input type, usually `Omit<Resource, 'type' | ...>`)
   - Add `@interface` to the Config type so TypeDoc flattens it
   - Add `@defaultValue` to any optional properties with defaults
   - Add `@expand` to small supporting types/interfaces

2. **Validation** (`src/validation/newresource.ts`):
   - Export `validateNewResource(config: unknown): BlueprintError[]`
   - Call `validateResource()` for base validation if applicable

3. **Definer** (`src/definers/newresource.ts`):
   - Export `defineNewResource(config: XConfig): XResource`
   - Set `type` field, call `runValidation()`
   - Add JSDoc with untitled `@example` (minimal usage) and titled `@example` (advanced/all-options)
   - Add `@expandType BlueprintNewResourceConfig` to inline the parameter type in docs
   - Match visibility tags (`@public`/`@beta`/`@alpha`) with the Config type

4. **Exports** (`src/index.ts`):
   - Add exports for all three files

5. **Tests**: Mirror structure in `test/unit/`

6. **Verify docs**: Run `npm run docs:typedoc` and check the generated HTML for correct rendering. The build must finish with 0 warnings. An "Other" category in the navigation means an export has no `@category`.

## CI/CD

PR checks run on Node 22.x, 24.x, 26.x across macOS, Ubuntu, Windows.
Full test suite must pass: `npm test` (includes typecheck, unit, integration, lint).
