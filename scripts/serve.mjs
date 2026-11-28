import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';

const root = resolve(process.env.APORIA_SERVE_DIRECTORY ?? 'dist');
const projectRoot = resolve();
const port = Number(process.env.PORT ?? 4173);
if (root === projectRoot || !root.startsWith(projectRoot + sep)) {
  throw new Error('Refusing to serve outside a project output directory.');
}
const contentTypes = new Map([
  ['.css', 'text/css; charset=utf-8'],
  ['.html', 'text/html; charset=utf-8'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.png', 'image/png'],
  ['.svg', 'image/svg+xml'],
  ['.webp', 'image/webp'],
  ['.woff2', 'font/woff2'],
]);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}

function sendFile(request, response, filePath, statusCode = 200) {
  response.writeHead(statusCode, {
    'Content-Type': contentTypes.get(extname(filePath).toLowerCase()) ?? 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'DENY',
  });
  if (request.method === 'HEAD') response.end();
  else createReadStream(filePath).pipe(response);
}

const server = createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://127.0.0.1').pathname);
  } catch {
    response.writeHead(400).end();
    return;
  }

  const relativePath = pathname.replace(/^\/+/, '') || 'index.html';
  let filePath = resolve(root, relativePath);
  if (filePath !== root && !filePath.startsWith(root + sep)) {
    response.writeHead(403).end();
    return;
  }

  try {
    let fileInfo = await stat(filePath);
    if (fileInfo.isDirectory()) {
      filePath = resolve(filePath, 'index.html');
      fileInfo = await stat(filePath);
    }

    if (!fileInfo.isFile()) throw new Error('Not a file');
    sendFile(request, response, filePath);
  } catch {
    if (extname(relativePath) === '') {
      const indexPath = resolve(root, relativePath, 'index.html');
      if (indexPath.startsWith(root + sep)) {
        try {
          const indexInfo = await stat(indexPath);
          if (indexInfo.isFile()) {
            sendFile(request, response, indexPath);
            return;
          }
        } catch {
          // Continue to the not-found page.
        }
      }
    }

    const notFoundPath = resolve(root, '404.html');
    try {
      const notFoundInfo = await stat(notFoundPath);
      if (notFoundInfo.isFile()) {
        sendFile(request, response, notFoundPath, 404);
        return;
      }
    } catch {
      // Fall through to an empty 404 until the build creates its page.
    }
    response.writeHead(404).end();
  }
});

server.listen(port, '127.0.0.1', () => {
  process.stdout.write('Aporia preview available at http://127.0.0.1:' + port + '\n');
});
