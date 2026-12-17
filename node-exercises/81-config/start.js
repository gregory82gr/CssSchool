import { createApp } from './server.js';

const port = Number(process.env.PORT) || 3000;
const server = await createApp();
server.listen(port, () => console.log('Listening on http://localhost:' + port));
