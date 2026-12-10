const test = require('ava').default;
const prettier = require('prettier');

/**
 * @param {string} code
 * @param {string} filepath
 */
const format = (code, filepath) => prettier.format(code, { parser: 'typescript', filepath, plugins: ['./index.js'] });

test('gives the same result when alternating between files', async (t) => {
	const a = 'import { foo, bar } from "foobar";\nexport const x = foo + bar;\n';
	const b = 'import { baz, qux } from "other";\nexport const y = baz + qux;\n';

	const first = await format(a, 'a.ts');
	await format(b, 'b.ts');

	t.is(first, 'import { bar, foo } from "foobar";\nexport const x = foo + bar;\n');
	t.is(await format(a, 'a.ts'), first);
});

test('reflects changed text for the same file', async (t) => {
	await format('import { foo, bar } from "foobar";\nexport const x = foo + bar;\n', 'a.ts');

	const changed = await format('import { foo, bar } from "foobar";\nexport const x = foo;\n', 'a.ts');

	t.is(changed, 'import { foo } from "foobar";\nexport const x = foo;\n');
});
