import { Env } from '../types';
import { jsonResponse, errorResponse } from '../lib/middleware';

const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  entry.count++;
  return entry.count <= MAX_ATTEMPTS;
}

export async function handleAuth(request: Request, env: Env, path: string): Promise<Response> {
  if (path === '/api/auth/signup') return handleSignup(request, env);
  if (path === '/api/auth/login') return handleLogin(request, env);
  if (path === '/api/auth/session') return handleSession(request, env);
  if (path === '/api/auth/refresh') return handleRefresh(request, env);
  return errorResponse('Ruta no encontrada', 404);
}

async function handleSignup(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') return errorResponse('Método no permitido', 405);

  const { email, password, invite_code } = await request.json() as {
    email: string; password: string; invite_code: string;
  };

  if (!email || !password || !invite_code) {
    return errorResponse('Faltan campos obligatorios');
  }

  if (invite_code !== env.INVITE_CODE) {
    return errorResponse('Código de invitación inválido', 403);
  }

  const res = await fetch(`${env.SUPABASE_URL}/auth/v1/signup`, {
    method: 'POST',
    headers: {
      'apikey': env.SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();
  if (!res.ok) return jsonResponse(data, res.status);

  return jsonResponse({ message: 'Registro exitoso. Verificá tu correo.' });
}

async function handleLogin(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') return errorResponse('Método no permitido', 405);

  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (!checkRateLimit(ip)) {
    return errorResponse('Demasiados intentos. Intente en 15 minutos.', 429);
  }

  const { email, password } = await request.json() as {
    email: string; password: string;
  };

  if (!email || !password) {
    return errorResponse('Faltan campos obligatorios');
  }

  const res = await fetch(`${env.SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: {
      'apikey': env.SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();
  if (!res.ok) return jsonResponse({ error: 'Credenciales inválidas' }, 401);

  return jsonResponse(data);
}

async function handleSession(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'GET') return errorResponse('Método no permitido', 405);

  const authHeader = request.headers.get('Authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return errorResponse('No autenticado', 401);
  }

  const token = authHeader.slice(7);
  const res = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
    headers: {
      'apikey': env.SUPABASE_ANON_KEY,
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!res.ok) return errorResponse('Sesión inválida', 401);

  const user = await res.json() as { id: string; email: string };
  return jsonResponse({ id: user.id, email: user.email });
}

async function handleRefresh(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') return errorResponse('Método no permitido', 405);

  const { refresh_token } = await request.json() as { refresh_token: string };
  if (!refresh_token) return errorResponse('Falta refresh_token');

  const res = await fetch(`${env.SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
    method: 'POST',
    headers: {
      'apikey': env.SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ refresh_token }),
  });

  const data = await res.json();
  if (!res.ok) return errorResponse('Sesión expirada', 401);

  return jsonResponse(data);
}
