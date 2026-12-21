// Run by esm-import.spec.ts, to use threadedClass from a real ES module
import { threadedClass, ThreadedClassManager, RegisterExitHandlers } from '../dist/index.js'

ThreadedClassManager.handleExit = RegisterExitHandlers.NO

const [modulePath, exportName, disableMultithreading] = process.argv.slice(2)
const orgModule = modulePath.startsWith('url:') ? new URL(modulePath.slice(4), import.meta.url).href : modulePath

async function run () {
	const instance = await threadedClass(orgModule, exportName, ['abc'], {
		disableMultithreading: disableMultithreading === 'true'
	})
	console.log(await instance.getName())
	await ThreadedClassManager.destroyAll()
}
run().catch((e) => {
	console.error(e)
	process.exit(1)
})
