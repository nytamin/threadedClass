import { fileURLToPath, pathToFileURL } from 'url'

/**
 * Returns true if running in th browser (if not, then we're in NodeJS)
 */
export function isBrowser (): boolean {
	return !(process && process.hasOwnProperty('stdin'))
}
export function browserSupportsWebWorkers (): boolean {
	// @ts-ignore
	return !!(isBrowser() && window.Worker)
}
export function nodeSupportsWorkerThreads () {
	const workerThreads = getWorkerThreads()
	return !!workerThreads
}
/**
 * Returns true if a process with the given pid is currently running
 */
export function isRunning (pid: number): boolean {
	try {
		// Sending signal 0 doesn't kill the process, it only checks for its existence:
		return process.kill(pid, 0)
	} catch (e) {
		// EPERM means the process exists but we don't have permission to signal it:
		return (e as NodeJS.ErrnoException).code === 'EPERM'
	}
}

export function getWorkerThreads (): typeof import('worker_threads') | null {
	try {
		const workerThreads = require('worker_threads')
		return workerThreads
	} catch (e) {
		return null
	}
}
/**
 * Converts file:// URLs into a normal file path. Anything else is returned as is.
 * (Inside of ES modules, both import.meta.url and the file names in stack traces are URLs)
 */
export function toFilePath (pathOrUrl: string): string {
	return pathOrUrl.startsWith('file://') ? fileURLToPath(pathOrUrl) : pathOrUrl
}
/**
 * Resolve the full path to a module.
 * If a .js file doesn't exist, this looks for the matching .ts file instead, same as Typescript does for imports.
 * That makes the same path work both in compiled code, and when running the source files directly (using tsx or similar).
 */
export function resolveModulePath (modulePath: string): string {
	try {
		return require.resolve(modulePath)
	} catch (e) {
		const tsPath = modulePath.replace(/\.([cm]?)js$/, '.$1ts')
		if (tsPath !== modulePath) {
			try {
				return require.resolve(tsPath)
			} catch {
				// Ignore, the original error is more useful
			}
		}
		throw e
	}
}
/**
 * Load a module using require(), or import() if it is an ES module which can't be loaded with require().
 * @param modulePath Absolute path to the module
 */
export function loadModule (modulePath: string): Promise<any> {
	try {
		return Promise.resolve(require(modulePath))
	} catch (e) {
		const code = (e as NodeJS.ErrnoException).code
		if (
			code !== 'ERR_REQUIRE_ESM' && // Node.js version without support for require() of ES modules
			code !== 'ERR_REQUIRE_ASYNC_MODULE' // The ES module uses top-level await
		) throw e

		// This must not be a normal import at the top of the file, see the comment in importModule.ts
		const { importModule } = require('./importModule') as typeof import('./importModule')
		return importModule(pathToFileURL(modulePath).href)
	}
}
/**
 * Helper function to simply assert that the value is of the type never.
 * Usage: at the end of if/else or switch, to ensure that there is no fallthrough.
 */
export function assertNever (_value: never): void {
	// does nothing
}
export function getErrorStack (err: any): string {
	if (typeof err === 'object') {
		const stack = err.stack
		if (stack) return stack
		return `${err}`
	} else {
		return `${err}`
	}
}
/**
 * Strips a stack trace of the lines following (and including) a number of regexps, each matching a line in the stack trace.
 */
export function stripStack (stack: string, matchLines: RegExp[]): string
export function stripStack (stack: undefined, matchLines: RegExp[]): undefined
export function stripStack (stack: string | undefined, matchLines: RegExp[]): string | undefined {
	if (!stack) return stack

	const stackLines = stack.split('\n')
	let matchIndex = -1
	for (let i = 0; i < stackLines.length; i++) {
		let matching = false
		for (const line of matchLines) {
			if (stackLines[i] && stackLines[i].match(line)) {
				if (matchIndex === -1) matchIndex = i
				matching = true
				i += 1
			} else {
				matching = false
				break
			}
		}
		if (matching) {
			return stackLines.slice(0, matchIndex).join('\n')
		}
	}
	// else, return the original:
	return stack
}
export function combineErrorStacks (orgError: Error, ...stacks: string[]): Error
export function combineErrorStacks (orgError: string, ...stacks: string[]): string
export function combineErrorStacks (orgError: Error | string, ...stacks: string[]): Error | string
export function combineErrorStacks (orgError: Error | string, ...stacks: string[]): Error | string {

	if (typeof orgError === 'object') {
		const err = new Error(orgError.message)
		err.stack = combineErrorStacks(`${orgError.stack}`, ...stacks)
		return err
	} else {
		return orgError + '\n' + stacks.join('\n')
	}
}

/** A specific type of Map which contains an array of values */
export class ArrayMap<Key extends string, Value extends any> extends Map<Key, Value[]> {
	constructor () {
		super()
	}
	/** Appends new elements to the end of an array, and returns the new length of the array.  */
	push (key: Key, value: Value): number {
		const arr = this.get(key)
		if (!arr) {
			this.set(key, [value])
			return 1
		} else {
			arr.push(value)
			return arr.length
		}
	}
	/** Removes an element from the array, returns true if the element was found and removed */
	remove (key: Key, value: Value): boolean {
		let removedSomething = false
		const arr = this.get(key)
		if (arr) {
			const index = arr.indexOf(value)
			if (index !== -1) {
				arr.splice(index, 1)
				removedSomething = true
			}
			if (arr.length === 0) {
				this.delete(key)
			}
		}
		return removedSomething
	}
	arraySize (key: Key): number {
		return this.get(key)?.length ?? 0
	}
	/** The total number of elements in all of the arrays  */
	get totalSize (): number {
		let total = 0
		for (const arr of this.values()) {
			total += arr.length
		}
		return total
	}
}
