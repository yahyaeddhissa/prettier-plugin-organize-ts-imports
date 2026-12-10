const { dirname } = require('path');
const ts = require('typescript-bundled');
const { findTsconfig } = require('./find-tsconfig');
const { getCompilerOptions } = require('./get-compiler-options');

/**
 * @typedef {{ fileName: string, text: string, version: number }} ActiveFile
 * @typedef {{ compilerOptions: import('typescript-bundled').CompilerOptions, optionsKey: string, activeFile: { value?: ActiveFile }, languageService: import('typescript-bundled').LanguageService }} Service
 */

/** Shared between services so parsed files are reused across calls. */
const documentRegistry = ts.createDocumentRegistry();

/** @type {Map<string, Service>} */
const services = new Map();

let versionCounter = 0;

/**
 * Get a language service for the project of the given file, reusing it across calls.
 *
 * @param {string} filepath
 * @param {string} code
 * @returns {import('typescript-bundled').LanguageService}
 */
function getLanguageService(filepath, code) {
	const tsconfig = findTsconfig(filepath);
	const compilerOptions = getCompilerOptions(tsconfig);
	const optionsKey = JSON.stringify(compilerOptions);
	const key = tsconfig ?? '';

	let service = services.get(key);

	if (!service || service.optionsKey !== optionsKey) {
		service = createService(tsconfig, compilerOptions, optionsKey);
		services.set(key, service);
	}

	const { activeFile } = service;
	const current = activeFile.value;

	if (!current || current.fileName !== filepath || current.text !== code) {
		activeFile.value = { fileName: filepath, text: code, version: ++versionCounter };
	}

	return service.languageService;
}

/**
 * @param {string | undefined} tsconfig
 * @param {import('typescript-bundled').CompilerOptions} compilerOptions
 * @param {string} optionsKey
 * @returns {Service}
 */
function createService(tsconfig, compilerOptions, optionsKey) {
	/** @type {{ value?: ActiveFile }} */
	const activeFile = {};

	/** @type {import('typescript-bundled').LanguageServiceHost} */
	const host = {
		directoryExists: ts.sys.directoryExists,
		fileExists: ts.sys.fileExists,
		getDefaultLibFileName: ts.getDefaultLibFileName,
		getDirectories: ts.sys.getDirectories,
		readDirectory: ts.sys.readDirectory,
		readFile: ts.sys.readFile,
		getCurrentDirectory: () => (tsconfig ? dirname(tsconfig) : ts.sys.getCurrentDirectory()),
		getCompilationSettings: () => compilerOptions,
		getNewLine: () => ts.sys.newLine,
		getScriptFileNames: () => (activeFile.value ? [activeFile.value.fileName] : []),
		getScriptVersion: () => String(activeFile.value?.version ?? 0),
		getScriptSnapshot: (fileName) => {
			if (activeFile.value && fileName === activeFile.value.fileName) {
				return ts.ScriptSnapshot.fromString(activeFile.value.text);
			}
		},
	};

	return { compilerOptions, optionsKey, activeFile, languageService: ts.createLanguageService(host, documentRegistry) };
}

module.exports = { getLanguageService };
