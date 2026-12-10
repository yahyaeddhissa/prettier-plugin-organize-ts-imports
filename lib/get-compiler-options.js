const { dirname } = require('path');
const { statSync } = require('fs');
const ts = require('typescript-bundled');

/** @type {Map<string, { mtimeMs: number, compilerOptions: import('typescript-bundled').CompilerOptions }>} */
const cache = new Map();

/**
 * Get the compiler options from the path to a tsconfig, re-reading it when its modification time changes.
 *
 * @param {string | undefined} tsconfig path to tsconfig
 */
function getCompilerOptions(tsconfig) {
	const key = tsconfig ?? '';
	const mtimeMs = tsconfig ? statSync(tsconfig).mtimeMs : 0;
	const cached = cache.get(key);

	if (cached && cached.mtimeMs === mtimeMs) {
		return cached.compilerOptions;
	}

	const compilerOptions = tsconfig
		? ts.parseJsonConfigFileContent(ts.readConfigFile(tsconfig, ts.sys.readFile).config, ts.sys, dirname(tsconfig))
				.options
		: ts.getDefaultCompilerOptions();

	cache.set(key, { mtimeMs, compilerOptions });

	return compilerOptions;
}

module.exports = { getCompilerOptions };
