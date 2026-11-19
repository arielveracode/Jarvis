-- Atomic quota reservation to prevent TOCTOU race condition.
-- Pattern: reserve_quota → run inference → adjust_quota
-- If inference fails, adjust_quota(reserved, 0) releases the reservation.

-- reserve_quota: Atomically check budget and reserve estimated neurons.
-- Uses FOR UPDATE to serialize concurrent requests on the same user+date row.
-- Returns remaining neurons (>= 0) on success, -1 if budget insufficient.
CREATE OR REPLACE FUNCTION public.reserve_quota(
  p_estimated_neurons REAL,
  p_daily_limit REAL
)
RETURNS REAL
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_current REAL;
BEGIN
  IF p_estimated_neurons <= 0 THEN
    RAISE EXCEPTION 'p_estimated_neurons must be positive';
  END IF;

  INSERT INTO public.usage_tracking (user_id, date, neurons_used, requests_count)
  VALUES (auth.uid(), CURRENT_DATE, 0, 0)
  ON CONFLICT (user_id, date) DO NOTHING;

  SELECT neurons_used INTO v_current
  FROM public.usage_tracking
  WHERE user_id = auth.uid() AND date = CURRENT_DATE
  FOR UPDATE;

  IF v_current + p_estimated_neurons > p_daily_limit THEN
    RETURN -1;
  END IF;

  UPDATE public.usage_tracking
  SET neurons_used = v_current + p_estimated_neurons
  WHERE user_id = auth.uid() AND date = CURRENT_DATE;

  RETURN p_daily_limit - (v_current + p_estimated_neurons);
END;
$$;

REVOKE ALL ON FUNCTION public.reserve_quota(REAL, REAL) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.reserve_quota(REAL, REAL) FROM anon;
GRANT EXECUTE ON FUNCTION public.reserve_quota(REAL, REAL) TO authenticated;

-- adjust_quota: Adjust reserved neurons to actual usage after inference.
-- p_actual_neurons = 0 releases the full reservation (inference failed).
-- Increments requests_count only when actual > 0 (successful inference).
-- Floor at 0 prevents negative totals from estimation drift.
-- Returns the new daily total.
CREATE OR REPLACE FUNCTION public.adjust_quota(
  p_reserved_neurons REAL,
  p_actual_neurons REAL
)
RETURNS REAL
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_new_total REAL;
BEGIN
  IF p_actual_neurons < 0 THEN
    RAISE EXCEPTION 'p_actual_neurons must be non-negative';
  END IF;

  UPDATE public.usage_tracking
  SET
    neurons_used = GREATEST(0, neurons_used - p_reserved_neurons + p_actual_neurons),
    requests_count = CASE
      WHEN p_actual_neurons > 0 THEN requests_count + 1
      ELSE requests_count
    END
  WHERE user_id = auth.uid() AND date = CURRENT_DATE
  RETURNING neurons_used INTO v_new_total;

  RETURN COALESCE(v_new_total, 0);
END;
$$;

REVOKE ALL ON FUNCTION public.adjust_quota(REAL, REAL) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.adjust_quota(REAL, REAL) FROM anon;
GRANT EXECUTE ON FUNCTION public.adjust_quota(REAL, REAL) TO authenticated;
