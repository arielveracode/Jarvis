-- Fix: wrap auth.uid() in (select ...) so PostgreSQL evaluates it once per
-- query instead of once per row, avoiding the auth_rls_initplan warning.

ALTER POLICY "owner_conversations" ON public.conversations
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

ALTER POLICY "owner_messages" ON public.messages
  USING (
    conversation_id IN (
      SELECT id FROM public.conversations WHERE user_id = (select auth.uid())
    )
  )
  WITH CHECK (
    conversation_id IN (
      SELECT id FROM public.conversations WHERE user_id = (select auth.uid())
    )
  );

ALTER POLICY "owner_memories" ON public.memories
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

ALTER POLICY "usage_select_own" ON public.usage_tracking
  USING ((select auth.uid()) = user_id);

ALTER POLICY "owner_logs" ON public.action_log
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);
