import { summarise } from './report.js';

const folder = process.argv[2] || 'bookings';
const { files, seats } = await summarise(folder);
console.log(files + ' bookings · ' + seats + ' seats');
