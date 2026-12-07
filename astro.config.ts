import mdx from '@astrojs/mdx';
import { defineConfig } from 'astro/config';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { loadEnv, type Plugin } from 'vite';
import { handleContactGet, handleContactPost, type ContactEnv } from './src/lib/contact-handler';

function readRequestBody(request: IncomingMessage) {
  return new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = [];

    request.on('data', (chunk: Buffer | string) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    });
    request.on('end', () => resolve(Buffer.concat(chunks)));
    request.on('error', reject);
  });
}

function createContactMiddleware(env: ContactEnv) {
  return async (request: IncomingMessage, response: ServerResponse) => {
    const method = request.method?.toUpperCase() || 'GET';
    const headers = new Headers();

    Object.entries(request.headers).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach((item) => headers.append(key, item));
      } else if (value) {
        headers.set(key, value);
      }
    });

    const rawBody = method === 'GET' || method === 'HEAD' ? undefined : await readRequestBody(request);
    const host = request.headers.host || 'localhost';
    const contactRequest = new Request(`http://${host}/api/contact`, {
      method,
      headers,
      body: rawBody ? new Uint8Array(rawBody) : undefined,
    });
    const contactResponse =
      method === 'POST' ? await handleContactPost(contactRequest, env) : handleContactGet();

    response.statusCode = contactResponse.status;
    contactResponse.headers.forEach((value, key) => response.setHeader(key, value));
    response.end(Buffer.from(await contactResponse.arrayBuffer()));
  };
}

function contactApiDevPlugin(env: ContactEnv): Plugin {
  const middleware = createContactMiddleware(env);
  return {
    name: 'contact-api-dev',
    configureServer(server) {
      server.middlewares.use('/api/contact', middleware);
    },
  };
}

const env = loadEnv(process.env.NODE_ENV || 'development', process.cwd(), '');

export default defineConfig({
  site: 'https://teddschreiner.de',
  integrations: [mdx()],
  vite: {
    plugins: [contactApiDevPlugin(env)],
  },
});
