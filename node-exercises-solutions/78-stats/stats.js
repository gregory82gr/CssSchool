// Adds up the numbers given in the terminal: node stats.js 4 8 15

const numbers = process.argv.slice(2).map(Number);

if (numbers.length === 0) {
  console.log('Give me some numbers, like: node stats.js 4 8 15');
  process.exitCode = 1;
} else {
  let total = 0;
  for (const n of numbers) {
    total = total + n;
  }
  const average = total / numbers.length;
  console.log(numbers.length + ' numbers · total ' + total + ' · average ' + average);
}
