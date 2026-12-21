// The top-level await makes it impossible to load this using require()
await Promise.resolve()

export class EsmClass {
	constructor (name) {
		this.name = name
	}
	getName () {
		return this.name
	}
}
