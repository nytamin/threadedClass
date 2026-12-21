/**
 * Load a module using a native import().
 * This is in a separate file which must only be loaded when needed, as Node.js 8 fails to parse any file containing an import()
 *
 * Note: this relies on "module": "node16" in tsconfig.build.json, otherwise Typescript compiles it into a require()
 */
export function importModule (url: string): Promise<any> {
	return import(url)
}
