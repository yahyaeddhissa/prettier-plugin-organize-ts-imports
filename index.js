const { parsers: typescriptParsers } = require('prettier/plugins/typescript');

const organizeModule = require('./lib/organize');

/**
 * Organize the code's imports using the `organizeImports` feature of the TypeScript language service API.
 *
 * @param {string} code
 * @param {import('prettier').ParserOptions} options
 */
const organizeImports = (code, options) => {
	if (code.includes('// organize-imports-ignore') || code.includes('// tslint:disable:ordered-imports')) {
		return code;
	}

	try {
		return organizeModule.organize(code, options);
	} catch (error) {
		console.warn(
			`[prettier-plugin-organize-ts-imports] Could not organize imports in ${options.filepath ?? 'stdin'}:`,
			error,
		);

		return code;
	}
};

/**
 * The `typescript` parser Prettier would use without this plugin: the last one registered before it.
 *
 * @param {import('prettier').ParserOptions} options
 * @returns {import('prettier').Parser}
 */
const getDelegateParser = (options) => {
	const plugins = /** @type {import('prettier').Plugin[]} */ (options.plugins ?? []);

	/** @type {any[]} */
	const registered = plugins
		.map((plugin) => plugin.parsers?.typescript)
		.filter((entry) => entry !== undefined && (typeof entry === 'function' || entry.parse !== parse));

	const entry = registered[registered.length - 1];

	// Built-in parsers arrive as lazy loaders; the builtin is loaded synchronously so `parse` stays sync.
	return entry && typeof entry !== 'function' ? entry : typescriptParsers.typescript;
};

/**
 * @param {string} code
 * @param {import('prettier').ParserOptions} options
 */
const parse = (code, options) => getDelegateParser(options).parse(code, options);

/**
 * Whether Prettier is formatting a range, judged on the text as it arrives.
 *
 * @param {string} code
 * @param {import('prettier').ParserOptions} options
 */
const isRangeFormat = (code, options) => {
	// Full-file formats set `rangeEnd` to the text length; range slices use `Infinity`.
	return options.rangeStart !== 0 || options.rangeEnd !== code.length;
};

/**
 * @param {string} code
 * @param {import('prettier').ParserOptions} options
 */
const preprocess = (code, options) => {
	const isRange = isRangeFormat(code, options);
	const delegate = getDelegateParser(options);
	const delegateCode = /** @type {string | Promise<string>} */ (
		delegate.preprocess ? delegate.preprocess(code, options) : code
	);

	if (typeof delegateCode !== 'string') {
		return delegateCode.then((text) => (isRange ? text : organizeImports(text, options)));
	}

	return isRange ? delegateCode : organizeImports(delegateCode, options);
};

const typescriptParser = { ...typescriptParsers.typescript, parse, preprocess };

/**
 * @type {import('prettier').Plugin}
 */
const plugin = {
	options: {
		organizeImportsSkipDestructiveCodeActions: {
			type: 'boolean',
			default: false,
			category: 'OrganizeImports',
			description: 'Skip destructive code actions like removing unused imports.',
		},
		organizeImportsTypeOrder: {
			type: 'choice',
			choices: [
				{
					value: 'last',
					description: 'Places type imports last.',
				},
				{
					value: 'first',
					description: 'Places type imports first.',
				},
				{
					value: 'inline',
					description: 'Keeps type imports in place.',
				},
			],
			category: 'OrganizeImports',
			description: 'How to sort type imports when mixed in an import statement.',
		},
	},
	parsers: {
		typescript: /** @type {import('prettier').Parser} */ (typescriptParser),
	},
};

module.exports = plugin;
