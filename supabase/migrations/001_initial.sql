-- JARVIS: Schema inicial
-- Tablas con Row Level Security para acceso exclusivo del propietario

-- Conversaciones
CREATE TABLE conversations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT DEFAULT 'Nueva conversación',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Mensajes
CREATE TABLE messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE NOT NULL,
  role TEXT CHECK (role IN ('user', 'assistant', 'system')) NOT NULL,
  content TEXT NOT NULL,
  tokens_input INTEGER DEFAULT 0,
  tokens_output INTEGER DEFAULT 0,
  neurons_used REAL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Memoria persistente (datos explícitos que JARVIS retiene)
CREATE TABLE memories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  category TEXT NOT NULL DEFAULT 'general',
  content TEXT NOT NULL,
  importance INTEGER DEFAULT 5 CHECK (importance BETWEEN 1 AND 10),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Consumo diario de neurons
CREATE TABLE usage_tracking (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  neurons_used REAL DEFAULT 0,
  requests_count INTEGER DEFAULT 0,
  UNIQUE(user_id, date)
);

-- Log de acciones y errores (sin datos sensibles)
CREATE TABLE action_log (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  details JSONB DEFAULT '{}',
  is_error BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Índices
CREATE INDEX idx_messages_conversation ON messages(conversation_id, created_at);
CREATE INDEX idx_conversations_user ON conversations(user_id, updated_at DESC);
CREATE INDEX idx_memories_user ON memories(user_id, importance DESC);
CREATE INDEX idx_usage_user_date ON usage_tracking(user_id, date);
CREATE INDEX idx_action_log_user ON action_log(user_id, created_at DESC);

-- RLS
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE memories ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE action_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "owner_conversations" ON conversations
  FOR ALL USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "owner_messages" ON messages
  FOR ALL USING (
    conversation_id IN (
      SELECT id FROM conversations WHERE user_id = (select auth.uid())
    )
  )
  WITH CHECK (
    conversation_id IN (
      SELECT id FROM conversations WHERE user_id = (select auth.uid())
    )
  );

CREATE POLICY "owner_memories" ON memories
  FOR ALL USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "usage_select_own" ON usage_tracking
  FOR SELECT USING ((select auth.uid()) = user_id);

CREATE POLICY "owner_logs" ON action_log
  FOR ALL USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- Función: registrar consumo de neurons (atómica, sin race conditions)
CREATE OR REPLACE FUNCTION public.track_usage(p_neurons REAL)
RETURNS REAL
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  current_total REAL;
BEGIN
  IF p_neurons <= 0 THEN
    RAISE EXCEPTION 'p_neurons must be positive';
  END IF;

  INSERT INTO public.usage_tracking (user_id, date, neurons_used, requests_count)
  VALUES (auth.uid(), CURRENT_DATE, p_neurons, 1)
  ON CONFLICT (user_id, date)
  DO UPDATE SET
    neurons_used = public.usage_tracking.neurons_used + EXCLUDED.neurons_used,
    requests_count = public.usage_tracking.requests_count + 1
  RETURNING neurons_used INTO current_total;

  RETURN current_total;
END;
$$;

REVOKE ALL ON FUNCTION public.track_usage(REAL) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.track_usage(REAL) FROM anon;
GRANT EXECUTE ON FUNCTION public.track_usage(REAL) TO authenticated;

-- Función: obtener neurons consumidos hoy
CREATE OR REPLACE FUNCTION public.get_daily_neurons()
RETURNS REAL
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RETURN COALESCE(
    (SELECT neurons_used FROM public.usage_tracking
     WHERE user_id = auth.uid() AND date = CURRENT_DATE),
    0
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_daily_neurons() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_daily_neurons() FROM anon;
GRANT EXECUTE ON FUNCTION public.get_daily_neurons() TO authenticated;

-- Función: actualizar updated_at en conversations al insertar mensajes
CREATE OR REPLACE FUNCTION public.update_conversation_timestamp()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  UPDATE public.conversations SET updated_at = now()
  WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_message_insert
  AFTER INSERT ON messages
  FOR EACH ROW
  EXECUTE FUNCTION update_conversation_timestamp();
