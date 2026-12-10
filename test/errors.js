const test = require('ava').default;
const prettier = require('prettier');
const organizeModule = require('../lib/organize');

test.serial('warns with the file path and keeps the code when organizing fails', async (t) => {
	const code = 'import { bar, foo } from "foobar";\nexport const x = bar + foo;\n';
	/** @type {unknown[][]} */
	const warnings = [];

	const originalOrganize = organizeModule.organize;
	const originalWarn = console.warn;

	organizeModule.organize = () => {
		throw new Error('boom');
	};
	console.warn = (...args) => {
		warnings.push(args);
	};
	t.teardown(() => {
		organizeModule.organize = originalOrganize;
		console.warn = originalWarn;
	});

	const formattedCode = await prettier.format(code, {
		parser: 'typescript',
		filepath: 'file.ts',
		plugins: ['./index.js'],
	});

	t.is(formattedCode, code);
	t.is(warnings.length, 1);
	t.true(String(warnings[0][0]).includes('file.ts'));
});
