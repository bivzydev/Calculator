const assert = require('node:assert/strict');
const { evaluateExpression } = require('./calculator.js');

assert.equal(evaluateExpression('2 + 3 * 4'), 14);
assert.equal(evaluateExpression('(2 + 3) * 4'), 20);
assert.equal(evaluateExpression('2**3**2'), 512);
assert.equal(evaluateExpression('-2**2'), -4);
assert.equal(evaluateExpression('1e3 + 2'), 1002);
assert.throws(() => evaluateExpression('2 / 0'), /divide by zero/);
assert.throws(() => evaluateExpression('2 +'), /Expected/);

console.log('Calculator parser tests passed.');
