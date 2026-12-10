[![Tests](https://github.com/yahyaeddhissa/prettier-plugin-organize-ts-imports/actions/workflows/test.yml/badge.svg)](https://github.com/yahyaeddhissa/prettier-plugin-organize-ts-imports/actions/workflows/test.yml) [![Publish](https://github.com/yahyaeddhissa/prettier-plugin-organize-ts-imports/actions/workflows/publish.yml/badge.svg)](https://github.com/yahyaeddhissa/prettier-plugin-organize-ts-imports/actions/workflows/publish.yml)

# Prettier Plugin: Organize TS Imports

A Prettier plugin that organizes TypeScript imports (sorts, combines, and removes unused ones) using the `organizeImports` feature of the TypeScript language service API. This is the same as the "Organize Imports" action in VS Code.

This plugin is a TypeScript-only rewrite of [prettier-plugin-organize-imports](https://github.com/simonhaenisch/prettier-plugin-organize-imports) by Simon Hänisch. It does not support Vue, JavaScript, or Prettier 2. If you are migrating, see [Migrating from prettier-plugin-organize-imports](#migrating-from-prettier-plugin-organize-imports).

**Features**

- Organizes TypeScript files processed by Prettier's `typescript` parser.
- Zero config.
- No more weird diffs or annoying merge conflicts in PRs caused by import statements.
- Works with any TypeScript version.

**Caveat: plugin order**

This plugin overrides Prettier's built-in `typescript` parser. Prettier uses the last loaded plugin that defines a parser with a given name, so this plugin **must be the last entry** in the `plugins` option. If another plugin that also overrides `typescript` is loaded after it, that plugin takes over and imports are not organized, without any error.

## Installation

```sh
npm install --save-dev prettier-plugin-organize-ts-imports
```

Requires Prettier 3 (peer dependency `prettier` `^3.0.0`) and Node.js 18.18 or newer. TypeScript is a dependency of this plugin, so you do not need to install it.

## Usage

Automatic plugin discovery is not supported in Prettier 3. Add the plugin as the last entry of the `plugins` config option, following the [Plugins docs](https://prettier.io/docs/en/plugins.html):

```json
{
  "plugins": ["prettier-plugin-organize-ts-imports"]
}
```

## Configuration

### Skip Files

Files containing the substring `// organize-imports-ignore` or `// tslint:disable:ordered-imports` are skipped.

### Skip Destructive Code Actions

If you don't want destructive code actions (like removing unused imports), you can enable the option `organizeImportsSkipDestructiveCodeActions` via your Prettier config.

```json
{
  "organizeImportsSkipDestructiveCodeActions": true
}
```

### Type Import Order

Use `organizeImportsTypeOrder` to choose where type-only specifiers go in a mixed import: `last`, `first`, or `inline` (keep them in place).

```json
{
  "organizeImportsTypeOrder": "first"
}
```

## Compatibility

### ESLint

For compatibility with [ESLint](https://eslint.org/) or other linters, see ["Integrating with Linters"](https://prettier.io/docs/en/integrating-with-linters.html) in the Prettier docs. You should have any import order rules/plugins disabled.

### React

Depending on your configuration, if you need the `React` import to stay even if it's "unused" (i.e. only needed for the JSX factory), make sure to have the `jsx` option set to `react` in your `tsconfig.json`. For more details [click here](https://www.typescriptlang.org/docs/handbook/jsx.html#basic-usage).

## Warnings

If organizing fails for a file, the plugin prints a warning with the file path and leaves that file's imports unchanged.

## Migrating from prettier-plugin-organize-imports

1. Uninstall `prettier-plugin-organize-imports` and install `prettier-plugin-organize-ts-imports`.
2. Replace the plugin name in the `plugins` option and make it the last entry.
3. Files other than TypeScript are no longer organized, including `.js`, `.jsx`, and `.vue`. Keep the original plugin if you need those.
4. Your options and skip comments (`// organize-imports-ignore`, `// tslint:disable:ordered-imports`) work as before.

TypeScript output comes from the same `organizeImports` feature, but the bundled TypeScript (6.x) can differ from your project's TypeScript version in edge cases.

## Limitations

- **Lazily loaded third-party parsers:** if another plugin exposes its `typescript` parser as a lazy loader (a function instead of an object), this plugin cannot delegate to it. That plugin's changes are skipped without a warning, and Prettier's built-in TypeScript parser is used instead. Most plugins expose plain objects and are not affected.

## Development

- `npm install`
- `npm test` runs the type check (`tsc`) and the tests (`ava`).
- CI runs on Node 18, 20, and 22, with Prettier 3.6.2 and the latest 3.x.

## Credits

The original project is [prettier-plugin-organize-imports](https://github.com/simonhaenisch/prettier-plugin-organize-imports) by Simon Hänisch (MIT). This package is a separate, TypeScript-only rewrite and is not a drop-in replacement for it.

## License

[MIT](/license). The original copyright notice is kept in the license file.
