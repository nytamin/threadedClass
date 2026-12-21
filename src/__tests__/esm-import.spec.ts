import { execFileSync } from 'child_process'
import * as path from 'path'
import * as ThreadedClassPkg from '../index'

const nodeMajor = parseInt(process.versions.node.split('.')[0], 10)
// Named imports from CommonJS packages are not supported in older versions of Node.js
const testIfSupported = nodeMajor >= 16 ? test : test.skip

describe('ES modules', () => {
	testIfSupported('every export is available as a named import', () => {
		const names = Object.keys(ThreadedClassPkg)
		expect(names).toContain('threadedClass')

		// This has to be done in a real Node.js process, as jest doesn't use the native module loader.
		// Like the workers in the other tests, this uses the built files in dist
		const script = `
			import { ${names.join(', ')} } from './dist/index.js'
			console.log(JSON.stringify([${names.map(name => `typeof ${name}`).join(', ')}]))
		`
		const output = execFileSync(process.execPath, ['--input-type=module', '-e', script], {
			cwd: path.resolve(__dirname, '../..'),
			encoding: 'utf8'
		})

		expect(JSON.parse(output)).toEqual(names.map(name => typeof (ThreadedClassPkg as any)[name]))
	})

	describe.each([['multi-threaded', false], ['single-threaded', true]])('%s', (_name, disableMultithreading) => {
		testIfSupported.each([
			['a relative path', './esmClass.mjs'],
			['a file url', 'url:./esmClass.mjs'],
			['a module using top-level await', './esmClassAsync.mjs']
		])('threadedClass() with %s', (_title, modulePath) => {
			const output = execFileSync(
				process.execPath,
				['test-lib/esmCaller.mjs', modulePath, 'EsmClass', `${disableMultithreading}`],
				{ cwd: path.resolve(__dirname, '../..'), encoding: 'utf8', timeout: 10000 }
			)
			expect(output.trim()).toEqual('abc')
		})
	})
})
