const test = require('ava').default;
const prettier = require('prettier');
const { parsers: typescriptParsers } = require('prettier/plugins/typescript');

/** Stand-in for another plugin that hooks the `typescript` parser. */
const otherPlugin = {
	parsers: {
		typescript: {
			...typescriptParsers.typescript,
			preprocess: (/** @type {string} */ code) => code.replace('__OTHER_PLUGIN__', '42'),
		},
	},
};

test('applies both this plugin and another typescript parser hook when loaded last', async (t) => {
	const code = 'import { foo, bar } from "foobar";\nexport const x = __OTHER_PLUGIN__ + foo + bar;\n';

	const formattedCode = await prettier.format(code, {
		parser: 'typescript',
		filepath: 'file.ts',
		plugins: [otherPlugin, './index.js'],
	});

	t.is(formattedCode, 'import { bar, foo } from "foobar";\nexport const x = 42 + foo + bar;\n');
});

test('organizes imports when called from inside another prettier.format call', async (t) => {
	const code = 'import { foo, bar } from "foobar";\nexport const x = foo + bar;\n';

	const formattedCode = await prettier.format(code, {
		parser: 'typescript',
		filepath: 'file.ts',
		plugins: ['./index.js'],
		originalText: code,
	});

	t.is(formattedCode, 'import { bar, foo } from "foobar";\nexport const x = foo + bar;\n');
});

test('does not organize imports for the babel parser', async (t) => {
	const code = 'import { foo, bar } from "foobar";\nexport const x = foo + bar;\n';

	const formattedCode = await prettier.format(code, { parser: 'babel', filepath: 'file.js', plugins: ['./index.js'] });

	t.is(formattedCode, code);
});
