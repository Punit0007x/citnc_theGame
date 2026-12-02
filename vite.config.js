import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STATE_FILE = path.resolve(__dirname, 'src/data/savedCampusState.json');

function saveCampusStatePlugin() {
  return {
    name: 'save-campus-state-to-code',
    configureServer(server) {
      server.middlewares.use('/__api/save-campus-to-code', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ ok: false, error: 'Method Not Allowed' }));
          return;
        }

        let body = '';
        let aborted = false;
        req.on('data', (chunk) => {
          body += chunk;
          if (body.length > 12 * 1024 * 1024) {
            aborted = true;
            res.statusCode = 413;
            res.end(JSON.stringify({ ok: false, error: 'Payload too large' }));
            req.destroy();
          }
        });

        req.on('end', () => {
          if (aborted) return;
          try {
            const parsed = JSON.parse(body);
            if (!parsed || !Array.isArray(parsed.entities)) {
              res.statusCode = 400;
              res.end(JSON.stringify({ ok: false, error: 'Invalid campus state payload' }));
              return;
            }
            fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
            fs.writeFileSync(STATE_FILE, JSON.stringify(parsed, null, 2) + '\n', 'utf8');
            res.setHeader('Content-Type', 'application/json');
            res.statusCode = 200;
            res.end(JSON.stringify({ ok: true, file: 'src/data/savedCampusState.json' }));
          } catch (err) {
            res.statusCode = 400;
            res.end(JSON.stringify({ ok: false, error: String(err) }));
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [saveCampusStatePlugin()],
});
