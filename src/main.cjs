const { main: compareMain } = require('./compare.cjs');
const { main: replacerMain } = require('./replacer.cjs');
const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

rl.question('Please select an option (compare/replace): ', (answer) => {
    if (answer.toLowerCase() === 'compare') {
      compareMain();
    } else if (answer.toLowerCase() === 'replace') {
      replacerMain();
    } else {
      console.log('Invalid option selected.');
    }
    rl.close();
});