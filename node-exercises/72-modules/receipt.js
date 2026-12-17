const { withVat, money } = require('./prices');

const prices = process.argv.slice(2).map(Number);
let net = 0;
for (const price of prices) net += price;

console.log('Net ' + money(net) + ' · with VAT ' + money(withVat(net)));
