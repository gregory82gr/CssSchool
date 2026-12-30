// Adds up the numbers given in the terminal: node stats.js 4 8 15

const numbers = process.argv.slice(1);

let total = 0;
for (const n of numbers) {
  total = total + n;
}

const average = total / numbers.length;
console.log(numbers.length + ' numbers · total ' + total + ' · average ' + average);
