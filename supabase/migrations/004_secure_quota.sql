-- Secure quota functions: remove client-controllable parameters.
-- 1. jarvis_config table stores daily_neuron_limit (RLS blocks direct access).
-- 2. pending_neurons column tracks active reservations internally.
-- 3. reserve_quota(REAL) reads limit from config, not from parameter.
-- 4. adjust_quota(REAL) validates against pending_neurons, not client input.

-- Config table: SECURITY DEFINER functions bypass RLS to read it.
-- No RLS policies = anon/authenticated cannot read or write via PostgREST.
CREATE TABLE IF NOT EXISTS public.jarvis_config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

ALTER TABLE public.jarvis_config ENABLE ROW LEVEL SECURITY;

INSERT INTO public.jarvis_config (key, value)
VALUES ('daily_neuron_limit', '9500')
ON CONFLICT (key) DO NOTHING;

-- Track active reservation so adjust_quota validates internally.
ALTER TABLE public.usage_tracking
ADD COLUMN IF NOT EXISTS pending_neurons REAL DEFAULT 0;

-- Drop old two-parameter versions first to avoid overload ambiguity.
DROP FUNCTION IF EXISTS public.reserve_quota(REAL, REAL);
DROP FUNCTION IF EXISTS public.adjust_quota(REAL, REAL);

-- reserve_quota: single parameter, reads limit from jarvis_config.
-- Auto-releases orphaned reservations (crashed Worker scenario).
CREATE OR REPLACE FUNCTION public.reserve_quota(
  p_estimated_neurons REAL
)
RETURNS REAL
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_limit REAL;
  v_current REAL;
  v_pending REAL;
BEGIN
  IF p_estimated_neurons <= 0 THEN
    RAISE EXCEPTION 'p_estimated_neurons must be positive';
  END IF;

  SELECT value::REAL INTO v_limit
  FROM public.jarvis_config
  WHERE key = 'daily_neuron_limit';

  IF v_limit IS NULL THEN
    RAISE EXCEPTION 'daily_neuron_limit not configured';
  END IF;

  INSERT INTO public.usage_tracking (user_id, date, neurons_used, requests_count, pending_neurons)
  VALUES (auth.uid(), CURRENT_DATE, 0, 0, 0)
  ON CONFLICT (user_id, date) DO NOTHING;

  SELECT neurons_used, pending_neurons INTO v_current, v_pending
  FROM public.usage_tracking
  WHERE user_id = auth.uid() AND date = CURRENT_DATE
  FOR UPDATE;

  IF v_pending > 0 THEN
    v_current := GREATEST(0, v_current - v_pending);
  END IF;

  IF v_current + p_estimated_neurons > v_limit THEN
    UPDATE public.usage_tracking
    SET neurons_used = v_current, pending_neurons = 0
    WHERE user_id = auth.uid() AND date = CURRENT_DATE;
    RETURN -1;
  END IF;

  UPDATE public.usage_tracking
  SET neurons_used = v_current + p_estimated_neurons,
      pending_neurons = p_estimated_neurons
  WHERE user_id = auth.uid() AND date = CURRENT_DATE;

  RETURN v_limit - (v_current + p_estimated_neurons);
END;
$$;

REVOKE ALL ON FUNCTION public.reserve_quota(REAL) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.reserve_quota(REAL) FROM anon;
GRANT EXECUTE ON FUNCTION public.reserve_quota(REAL) TO authenticated;

-- adjust_quota: single parameter, reads pending_neurons internally.
-- Rejects calls without a prior reservation.
CREATE OR REPLACE FUNCTION public.adjust_quota(
  p_actual_neurons REAL
)
RETURNS REAL
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_pending REAL;
  v_new_total REAL;
BEGIN
  IF p_actual_neurons < 0 THEN
    RAISE EXCEPTION 'p_actual_neurons must be non-negative';
  END IF;

  SELECT pending_neurons INTO v_pending
  FROM public.usage_tracking
  WHERE user_id = auth.uid() AND date = CURRENT_DATE
  FOR UPDATE;

  IF v_pending IS NULL OR v_pending = 0 THEN
    RAISE EXCEPTION 'no pending reservation to adjust';
  END IF;

  UPDATE public.usage_tracking
  SET
    neurons_used = GREATEST(0, neurons_used - v_pending + p_actual_neurons),
    pending_neurons = 0,
    requests_count = CASE
      WHEN p_actual_neurons > 0 THEN requests_count + 1
      ELSE requests_count
    END
  WHERE user_id = auth.uid() AND date = CURRENT_DATE
  RETURNING neurons_used INTO v_new_total;

  RETURN COALESCE(v_new_total, 0);
END;
$$;

REVOKE ALL ON FUNCTION public.adjust_quota(REAL) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.adjust_quota(REAL) FROM anon;
GRANT EXECUTE ON FUNCTION public.adjust_quota(REAL) TO authenticated;
