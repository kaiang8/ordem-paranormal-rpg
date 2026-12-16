CREATE FUNCTION public.update_character_resources(actor_id uuid, target_id uuid, new_resources jsonb)
RETURNS public.characters
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result public.characters;
BEGIN
  IF actor_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  UPDATE public.characters AS c
  SET
    sheet = jsonb_set(c.sheet, '{resources}', new_resources, false),
    updated_at = now()
  WHERE c.id = target_id
    AND (
      c.owner_id = actor_id
      OR EXISTS (
        SELECT 1
        FROM public.campaigns AS campaign
        WHERE campaign.id = c.campaign_id
          AND campaign.owner_id = actor_id
      )
    )
  RETURNING c.* INTO result;

  IF result.id IS NULL THEN
    RAISE EXCEPTION 'Character not found or resource adjustment not allowed';
  END IF;

  RETURN result;
END;
$$;

REVOKE ALL ON FUNCTION public.update_character_resources(uuid, uuid, jsonb) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.update_character_resources(uuid, uuid, jsonb) TO service_role;