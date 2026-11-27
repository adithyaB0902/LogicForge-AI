# JavaScript and TypeScript

JavaScript uses lexical scope and closures. const and let are block scoped, while var is function scoped. Closures retain access to variables from their surrounding scope.

Promises represent asynchronous results. async functions use await to write promise-based logic sequentially. Always handle rejection and avoid blocking the browser event loop.

The event loop schedules synchronous work, microtasks, timers, and browser rendering. DOM updates are not immediate when React or a framework batches state changes.

TypeScript adds static types to JavaScript. Prefer type aliases or interfaces for structured objects and discriminated unions for variants. Narrow unknown values before using them.

Avoid mutating React state directly. Compute the next state from props or the previous state and keys should be stable and unique in lists.
