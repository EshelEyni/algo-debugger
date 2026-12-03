import { defineConfig, type Connect, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { readFile, rename, writeFile } from 'node:fs/promises';

const USER_DATA_FILE = fileURLToPath(new URL('./user-data.json', import.meta.url));
const USER_DATA_ENDPOINT = '/__user-data';

/**
 * Serves the user data file (src/debugger/userData.ts) from the dev server.
 * GET returns the file, or null when it does not exist yet. POST replaces it.
 */
function userDataFile(): Plugin {
  const handler: Connect.NextHandleFunction = (req, res, next) => {
    if (req.url?.split('?')[0] !== USER_DATA_ENDPOINT) return next();
    const reply = (status: number, body: string) => {
      res.statusCode = status;
      res.setHeader('content-type', 'application/json');
      res.setHeader('cache-control', 'no-store');
      res.end(body);
    };
    if (req.method === 'GET') {
      readFile(USER_DATA_FILE, 'utf8').then(
        (text) => reply(200, text),
        () => reply(200, 'null'),
      );
      return;
    }
    if (req.method === 'POST') {
      const chunks: Buffer[] = [];
      req.on('data', (c: Buffer) => chunks.push(c));
      req.on('end', async () => {
        const text = Buffer.concat(chunks).toString('utf8');
        try {
          JSON.parse(text);
          // Write to a temp file first, so a crash never leaves half a file.
          const tmp = `${USER_DATA_FILE}.tmp`;
          await writeFile(tmp, text + '\n');
          await rename(tmp, USER_DATA_FILE);
          reply(200, 'true');
        } catch (err) {
          reply(400, JSON.stringify(String(err)));
        }
      });
      return;
    }
    reply(405, 'null');
  };
  return {
    name: 'user-data-file',
    configureServer: (server) => void server.middlewares.use(handler),
    configurePreviewServer: (server) => void server.middlewares.use(handler),
  };
}

// Two pages: the debugger (index.html) and the animation window (animation.html).
export default defineConfig({
  plugins: [react(), userDataFile()],
  server: {
    // Saving user data must not reload the page.
    watch: { ignored: ['**/user-data.json', '**/user-data.json.tmp'] },
  },
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        animation: fileURLToPath(new URL('./animation.html', import.meta.url)),
      },
    },
  },
});
