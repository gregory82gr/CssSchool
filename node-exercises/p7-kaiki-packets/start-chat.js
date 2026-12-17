// Start the chat: npm run chat
// Then, in two or more other terminals: node chat-client.js
import { createChat } from './chat.js';

const port = Number(process.env.PORT) || 7007;
createChat().listen(port, () => console.log(`Kaiki chat on port ${port}. Connect with: node chat-client.js`));
