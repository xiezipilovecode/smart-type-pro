const fs = require('fs');
const path = require('path');

const files = [
    'js/utils.js',
    'js/text-importer.js',
    'js/text-library-manager.js',
    'js/database-cleaner.js',
    'js/database-debugger.js',
    'js/app.js',
    'tests/e2e.test.js'
];

let failed = false;

files.forEach((p) => {
    try {
        const full = path.join(__dirname, '..', p);
        const src = fs.readFileSync(full, 'utf8');
        // Try a syntax parse by constructing a function
        new Function(src);
        console.log(`${p}: OK`);
    } catch (e) {
        console.error(`${p}: SYNTAX ERROR -> ${e.message}`);
        failed = true;
    }
});

if (failed) process.exitCode = 1;
