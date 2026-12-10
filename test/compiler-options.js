const { mkdtempSync, rmSync, writeFileSync } = require('fs');
const { tmpdir } = require('os');
const { join } = require('path');
const test = require('ava').default;
const ts = require('typescript-bundled');
const { getCompilerOptions } = require('../lib/get-compiler-options');

test('picks up changes to an extended base tsconfig', (t) => {
	const dir = mkdtempSync(join(tmpdir(), 'organize-ts-config-'));
	t.teardown(() => rmSync(dir, { recursive: true, force: true }));

	const base = join(dir, 'base.json');
	const tsconfig = join(dir, 'tsconfig.json');
	writeFileSync(base, '{ "compilerOptions": { "jsx": "react" } }');
	writeFileSync(tsconfig, '{ "extends": "./base.json" }');

	t.is(getCompilerOptions(tsconfig).jsx, ts.JsxEmit.React);

	writeFileSync(base, '{ "compilerOptions": { "jsx": "react-jsx" } }');

	t.is(getCompilerOptions(tsconfig).jsx, ts.JsxEmit.ReactJSX);
});
