import { Env } from '../types';
import { SupabaseClient } from '../lib/supabase';
import { jsonResponse, errorResponse, authenticate } from '../lib/middleware';

export async function handleHealth(request: Request, env: Env, path: string): Promise<Response> {
  if (path === '/api/health') {
    return jsonResponse({
      status: 'online',
      service: 'JARVIS',
      timestamp: new Date().toISOString(),
    });
  }

  if (path === '/api/usage') {
    return handleUsage(request, env);
  }

  return errorResponse('Ruta no encontrada', 404);
}

async function handleUsage(request: Request, env: Env): Promise<Response> {
  const user = await authenticate(request, env);
  if (!user) return errorResponse('No autenticado', 401);

  const sb = new SupabaseClient(env, user.token);
  const dailyNeurons = await sb.getDailyNeurons();
  const limit = parseFloat(env.DAILY_NEURON_LIMIT || '9500');

  const percentage = Math.round((dailyNeurons / limit) * 100);

  return jsonResponse({
    neurons_used: Math.round(dailyNeurons * 1000) / 1000,
    neurons_limit: limit,
    neurons_remaining: Math.round((limit - dailyNeurons) * 1000) / 1000,
    percentage_used: percentage,
    status: percentage >= 100 ? 'exhausted' : percentage >= 80 ? 'warning' : 'ok',
  });
}
