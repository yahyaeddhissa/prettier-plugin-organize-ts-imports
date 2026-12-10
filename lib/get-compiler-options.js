const { dirname } = require('path');
const ts = require('typescript-bundled');

/**
 * Read the compiler options from the path to a tsconfig, following its `extends` chain.
 *
 * @param {string | undefined} tsconfig path to tsconfig
 */
function getCompilerOptions(tsconfig) {
	return tsconfig
		? ts.parseJsonConfigFileContent(ts.readConfigFile(tsconfig, ts.sys.readFile).config, ts.sys, dirname(tsconfig))
				.options
		: ts.getDefaultCompilerOptions();
}

module.exports = { getCompilerOptions };
