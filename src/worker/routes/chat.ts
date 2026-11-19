import { Env, UserContext, ChatMessage } from '../types';
import { SupabaseClient } from '../lib/supabase';
import { runInference, buildSystemPrompt, estimateInputTokens } from '../lib/ai';
import { jsonResponse, errorResponse, authenticate } from '../lib/middleware';

export async function handleChat(request: Request, env: Env, path: string): Promise<Response> {
  const user = await authenticate(request, env);
  if (!user) return errorResponse('No autenticado', 401);

  const sb = new SupabaseClient(env, user.token);

  if (path === '/api/chat' && request.method === 'POST') {
    return handleSendMessage(request, env, user, sb);
  }
  if (path === '/api/conversations' && request.method === 'GET') {
    return handleListConversations(sb);
  }
  if (path.match(/^\/api\/conversations\/[\w-]+$/) && request.method === 'GET') {
    const id = path.split('/').pop()!;
    return handleGetConversation(id, env, sb);
  }
  if (path.match(/^\/api\/conversations\/[\w-]+$/) && request.method === 'DELETE') {
    const id = path.split('/').pop()!;
    return handleDeleteConversation(id, sb);
  }
  if (path.match(/^\/api\/conversations\/[\w-]+\/title$/) && request.method === 'PATCH') {
    const parts = path.split('/');
    const id = parts[3];
    return handleUpdateTitle(request, id, sb);
  }

  return errorResponse('Ruta no encontrada', 404);
}

async function handleSendMessage(
  request: Request, env: Env, user: UserContext, sb: SupabaseClient
): Promise<Response> {
  const { conversation_id, message } = await request.json() as {
    conversation_id?: string; message: string;
  };

  if (!message?.trim()) return errorResponse('El mensaje no puede estar vacío');

  const limit = parseFloat(env.DAILY_NEURON_LIMIT || '9500');
  const dailyNeurons = await sb.getDailyNeurons();

  if (dailyNeurons >= limit) {
    await sb.log(user.id, 'quota_exceeded', { daily_neurons: dailyNeurons, limit });
    return jsonResponse({
      error: 'quota_exceeded',
      message: 'Se alcanzó el límite diario de procesamiento. JARVIS estará disponible nuevamente mañana.',
      neurons_used: dailyNeurons,
      neurons_limit: limit,
    }, 429);
  }

  let convId = conversation_id;
  if (!convId) {
    const title = message.length > 60 ? message.slice(0, 57) + '...' : message;
    const conv = await sb.createConversation(user.id, title);
    if (!conv) return errorResponse('No se pudo crear la conversación', 500);
    convId = conv.id;
  } else {
    const conv = await sb.getConversation(convId);
    if (!conv) return errorResponse('Conversación no encontrada', 404);
  }

  const maxHistory = parseInt(env.MAX_HISTORY_MESSAGES || '20');
  const history = await sb.getMessages(convId, maxHistory);
  const memories = await sb.listMemories();

  const memoryTexts = memories.map(m => m.content);
  const systemPrompt = buildSystemPrompt(memoryTexts);

  const chatMessages: ChatMessage[] = [
    { role: 'system', content: systemPrompt },
  ];

  for (const msg of history) {
    chatMessages.push({
      role: msg.role as 'user' | 'assistant',
      content: msg.content,
    });
  }

  chatMessages.push({ role: 'user', content: message });

  const totalInputText = chatMessages.map(m => m.content).join(' ');
  const estInputTokens = estimateInputTokens(totalInputText);
  const estimatedInputNeurons = (estInputTokens * 5500) / 1_000_000;
  const remainingNeurons = limit - dailyNeurons;

  const maxOutputTokens = Math.min(
    1024,
    Math.floor((remainingNeurons - estimatedInputNeurons) * 1_000_000 / 36400)
  );

  if (maxOutputTokens <= 50) {
    return jsonResponse({
      error: 'quota_low',
      message: 'El presupuesto de hoy está casi agotado. JARVIS necesita descansar hasta mañana.',
      neurons_used: dailyNeurons,
      neurons_limit: limit,
    }, 429);
  }

  const estimatedOutputNeurons = (maxOutputTokens * 36400) / 1_000_000;
  const reservedNeurons = estimatedInputNeurons + estimatedOutputNeurons;
  const reserveResult = await sb.reserveQuota(reservedNeurons, limit);

  if (reserveResult < 0) {
    await sb.log(user.id, 'quota_exceeded', { reserved_attempted: reservedNeurons, limit });
    return jsonResponse({
      error: 'quota_exceeded',
      message: 'Se alcanzó el límite diario de procesamiento. JARVIS estará disponible nuevamente mañana.',
      neurons_limit: limit,
    }, 429);
  }

  try {
    const result = await runInference(
      env.AI,
      chatMessages,
      Math.min(maxOutputTokens, 1024),
    );

    const newTotal = await sb.adjustQuota(reservedNeurons, result.neurons.total);

    await sb.insertMessage(convId, 'user', message, 0, 0, 0);
    await sb.insertMessage(
      convId, 'assistant', result.text,
      result.usage.input, result.usage.output, result.neurons.total
    );

    await sb.log(user.id, 'chat_inference', {
      conversation_id: convId,
      input_tokens: result.usage.input,
      output_tokens: result.usage.output,
      neurons: result.neurons.total,
      reserved_neurons: reservedNeurons,
      daily_total: newTotal,
    });

    return jsonResponse({
      conversation_id: convId,
      response: result.text,
      usage: {
        neurons_this_message: Math.round(result.neurons.total * 1000) / 1000,
        neurons_today: Math.round(newTotal * 1000) / 1000,
        neurons_limit: limit,
        input_tokens: result.usage.input,
        output_tokens: result.usage.output,
      },
    });
  } catch (err: unknown) {
    await sb.adjustQuota(reservedNeurons, 0);

    const errMsg = err instanceof Error ? err.message : 'Error desconocido';
    await sb.log(user.id, 'inference_error', { error: errMsg, released_neurons: reservedNeurons }, true);
    return errorResponse(`Error de inferencia: ${errMsg}`, 500);
  }
}

async function handleListConversations(sb: SupabaseClient): Promise<Response> {
  const conversations = await sb.listConversations();
  return jsonResponse(conversations);
}

async function handleGetConversation(
  id: string, env: Env, sb: SupabaseClient
): Promise<Response> {
  const conv = await sb.getConversation(id);
  if (!conv) return errorResponse('Conversación no encontrada', 404);

  const maxHistory = parseInt(env.MAX_HISTORY_MESSAGES || '20');
  const messages = await sb.getMessages(id, maxHistory);

  return jsonResponse({ conversation: conv, messages });
}

async function handleDeleteConversation(id: string, sb: SupabaseClient): Promise<Response> {
  const ok = await sb.deleteConversation(id);
  if (!ok) return errorResponse('No se pudo eliminar', 500);
  return jsonResponse({ deleted: true });
}

async function handleUpdateTitle(
  request: Request, id: string, sb: SupabaseClient
): Promise<Response> {
  const { title } = await request.json() as { title: string };
  if (!title?.trim()) return errorResponse('El título no puede estar vacío');

  const ok = await sb.updateConversationTitle(id, title);
  if (!ok) return errorResponse('No se pudo actualizar', 500);
  return jsonResponse({ updated: true });
}
