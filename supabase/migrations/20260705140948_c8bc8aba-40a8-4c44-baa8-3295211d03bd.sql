
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;
-- has_role is intentionally callable by authenticated users (used in policies)
DROP POLICY IF EXISTS "Contact: anyone submit" ON public.contact_submissions;
-- Rate-limit-friendly: allow inserts constrained by non-empty required fields
CREATE POLICY "Contact: anyone submit"
  ON public.contact_submissions FOR INSERT TO anon, authenticated
  WITH CHECK (
    length(coalesce(name, '')) BETWEEN 1 AND 200
    AND length(coalesce(email, '')) BETWEEN 3 AND 320
    AND length(coalesce(message, '')) BETWEEN 1 AND 5000
    AND is_handled = false
  );
