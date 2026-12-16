// Greets the name given in the terminal: node hello.js Eleni
// process.argv is a list: [path to node, path to this file, then your words]

const name = process.argv[2] || 'world';
console.log('Hello, ' + name + '!');
