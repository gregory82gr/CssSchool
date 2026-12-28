// Step 4: the API. It turns requests into questions to the store, and answers into JSON.
import { createServer } from 'node:http';

export function createApp({ store }) {
  return createServer(async (req, res) => {
    // Your code here
    res.writeHead(501);
    res.end();
  });
}
