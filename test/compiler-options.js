const { mkdtempSync, rmSync, utimesSync, writeFileSync } = require('fs');
const { tmpdir } = require('os');
const { join } = require('path');
const test = require('ava').default;
const ts = require('typescript-bundled');
const { getCompilerOptions } = require('../lib/get-compiler-options');

test('re-reads a tsconfig when its modification time changes', (t) => {
	const dir = mkdtempSync(join(tmpdir(), 'organize-ts-config-'));
	t.teardown(() => rmSync(dir, { recursive: true, force: true }));

	const tsconfig = join(dir, 'tsconfig.json');
	writeFileSync(tsconfig, '{ "compilerOptions": { "jsx": "react" } }');

	t.is(getCompilerOptions(tsconfig).jsx, ts.JsxEmit.React);

	writeFileSync(tsconfig, '{ "compilerOptions": { "jsx": "react-jsx" } }');
	const later = new Date(Date.now() + 10_000);
	utimesSync(tsconfig, later, later);

	t.is(getCompilerOptions(tsconfig).jsx, ts.JsxEmit.ReactJSX);
});
