import { Env } from './types';
import { handleAuth } from './routes/auth';
import { handleChat } from './routes/chat';
import { handleMemory } from './routes/memory';
import { handleHealth } from './routes/health';
import { corsHeaders, errorResponse } from './lib/middleware';
import { serveStatic } from './static-files';

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }

    const url = new URL(request.url);
    const path = url.pathname;

    try {
      if (path.startsWith('/api/auth/')) {
        return handleAuth(request, env, path);
      }
      if (path === '/api/chat' || path.startsWith('/api/conversations')) {
        return handleChat(request, env, path);
      }
      if (path.startsWith('/api/memories')) {
        return handleMemory(request, env, path);
      }
      if (path === '/api/health' || path === '/api/usage') {
        return handleHealth(request, env, path);
      }

      const staticResponse = serveStatic(path);
      if (staticResponse) return staticResponse;

      return errorResponse('Ruta no encontrada', 404);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error interno';
      return errorResponse(msg, 500);
    }
  },
} satisfies ExportedHandler<Env>;
