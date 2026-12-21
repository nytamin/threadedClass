import { ThreadedClassManager, RegisterExitHandlers } from './parent-process/manager'
import { RestartTimeoutError, KillTimeoutError } from './api'
import { threadedClass } from './parent-process/threadedClass'

// `export *` covers the types, but Node.js can't see through its compiled output when an ES module imports this package.
// So any runtime values must also be listed explicitly below, to be available as named imports from ES modules.
export * from './api'
export * from './parent-process/threadedClass'
export {
	ThreadedClassManager,
	RegisterExitHandlers,
	RestartTimeoutError,
	KillTimeoutError,
	threadedClass
}
