const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');

test('Application server exists', () => {
    assert.ok(fs.existsSync('server.js'));
});

test('BMI calculator homepage exists', () => {
    assert.ok(fs.existsSync('index.html'));
});

test('BMI chart exists', () => {
    assert.ok(fs.existsSync('chart.html'));
});

test('Express dependency is configured', () => {
    const pkg = require('../package.json');
    assert.ok(pkg.dependencies.express);
});
