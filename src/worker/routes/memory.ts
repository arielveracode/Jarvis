import { Env, UserContext } from '../types';
import { SupabaseClient } from '../lib/supabase';
import { jsonResponse, errorResponse, authenticate } from '../lib/middleware';

export async function handleMemory(request: Request, env: Env, path: string): Promise<Response> {
  const user = await authenticate(request, env);
  if (!user) return errorResponse('No autenticado', 401);

  const sb = new SupabaseClient(env, user.token);

  if (path === '/api/memories' && request.method === 'GET') {
    const memories = await sb.listMemories();
    return jsonResponse(memories);
  }

  if (path === '/api/memories' && request.method === 'POST') {
    return handleCreateMemory(request, user, sb);
  }

  if (path.match(/^\/api\/memories\/[\w-]+$/) && request.method === 'DELETE') {
    const id = path.split('/').pop()!;
    const ok = await sb.deleteMemory(id);
    if (!ok) return errorResponse('No se pudo eliminar', 500);
    return jsonResponse({ deleted: true });
  }

  return errorResponse('Ruta no encontrada', 404);
}

async function handleCreateMemory(
  request: Request, user: UserContext, sb: SupabaseClient
): Promise<Response> {
  const { content, category, importance } = await request.json() as {
    content: string; category?: string; importance?: number;
  };

  if (!content?.trim()) return errorResponse('El contenido no puede estar vacío');

  const memory = await sb.createMemory(
    user.id,
    content.trim(),
    category?.trim() || 'general',
    Math.min(10, Math.max(1, importance || 5)),
  );

  if (!memory) return errorResponse('No se pudo crear la memoria', 500);

  await sb.log(user.id, 'memory_created', { memory_id: memory.id, category: memory.category });

  return jsonResponse(memory, 201);
}
