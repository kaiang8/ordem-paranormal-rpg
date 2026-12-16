CREATE TABLE public.item_uses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  character_id uuid NOT NULL REFERENCES public.characters(id) ON DELETE CASCADE,
  campaign_id uuid REFERENCES public.campaigns(id) ON DELETE CASCADE,
  character_name text NOT NULL,
  item_id text NOT NULL,
  item_name text NOT NULL,
  item_kind text NOT NULL CHECK (item_kind IN ('combate','habilidades','rituais','inventario')),
  costs jsonb NOT NULL,
  quantity_used integer NOT NULL DEFAULT 0 CHECK (quantity_used IN (0, 1)),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.item_uses TO authenticated;
GRANT ALL ON public.item_uses TO service_role;
ALTER TABLE public.item_uses ENABLE ROW LEVEL SECURITY;
CREATE POLICY item_uses_read ON public.item_uses FOR SELECT TO authenticated
USING (
  owner_id = (SELECT auth.uid())
  OR campaign_id IN (
    SELECT id FROM public.campaigns WHERE owner_id = (SELECT auth.uid())
  )
);
CREATE INDEX item_uses_owner ON public.item_uses(owner_id, created_at DESC);
CREATE INDEX item_uses_campaign ON public.item_uses(campaign_id, created_at DESC);
CREATE INDEX item_uses_character ON public.item_uses(character_id, created_at DESC);

CREATE FUNCTION public.use_character_item(actor_id uuid, target_id uuid, requested_item_id text)
RETURNS public.characters
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  target public.characters;
  selected jsonb;
  updated_items jsonb;
  updated_resources jsonb;
  kind text;
  item_type text;
  life_cost integer;
  sanity_cost integer;
  effort_cost integer;
  current_life integer;
  current_sanity integer;
  current_effort integer;
  quantity integer;
  quantity_used integer := 0;
BEGIN
  IF actor_id IS NULL THEN
    RAISE EXCEPTION 'UNAUTHORIZED';
  END IF;

  SELECT * INTO target
  FROM public.characters
  WHERE id = target_id AND owner_id = actor_id
  FOR UPDATE;

  IF target.id IS NULL THEN
    RAISE EXCEPTION 'CHARACTER_NOT_OWNED';
  END IF;

  SELECT entry INTO selected
  FROM jsonb_array_elements(COALESCE(target.sheet->'items', '[]'::jsonb)) AS entry
  WHERE entry->>'id' = requested_item_id
  LIMIT 1;

  IF selected IS NULL THEN
    RAISE EXCEPTION 'ITEM_NOT_FOUND';
  END IF;

  kind := selected->>'kind';
  item_type := COALESCE(
    selected->>'itemType',
    CASE WHEN kind = 'combate' THEN 'equipment' ELSE 'common' END
  );

  IF kind NOT IN ('habilidades', 'rituais') AND item_type <> 'consumable' THEN
    RAISE EXCEPTION 'ITEM_NOT_USABLE';
  END IF;

  life_cost := GREATEST(0, LEAST(999, ROUND(COALESCE((selected->>'lifeCost')::numeric, 0))::integer));
  sanity_cost := GREATEST(0, LEAST(999, ROUND(COALESCE((selected->>'sanityCost')::numeric, 0))::integer));
  effort_cost := GREATEST(0, LEAST(999, ROUND(COALESCE((selected->>'cost')::numeric, 0))::integer));
  current_life := COALESCE((target.sheet#>>'{resources,life,current}')::integer, 0);
  current_sanity := COALESCE((target.sheet#>>'{resources,sanity,current}')::integer, 0);
  current_effort := COALESCE((target.sheet#>>'{resources,effort,current}')::integer, 0);

  IF current_life < life_cost OR current_sanity < sanity_cost OR current_effort < effort_cost THEN
    RAISE EXCEPTION 'INSUFFICIENT_RESOURCES';
  END IF;

  updated_items := COALESCE(target.sheet->'items', '[]'::jsonb);
  IF item_type = 'consumable' THEN
    quantity := GREATEST(0, COALESCE((selected->>'quantity')::integer, 0));
    IF quantity < 1 THEN
      RAISE EXCEPTION 'EMPTY_CONSUMABLE';
    END IF;
    quantity_used := 1;
    SELECT COALESCE(jsonb_agg(
      CASE
        WHEN entry->>'id' = requested_item_id
        THEN jsonb_set(entry, '{quantity}', to_jsonb(quantity - 1), false)
        ELSE entry
      END ORDER BY position
    ), '[]'::jsonb)
    INTO updated_items
    FROM jsonb_array_elements(updated_items) WITH ORDINALITY AS entries(entry, position);
  END IF;

  updated_resources := target.sheet->'resources';
  updated_resources := jsonb_set(updated_resources, '{life,current}', to_jsonb(current_life - life_cost), false);
  updated_resources := jsonb_set(updated_resources, '{sanity,current}', to_jsonb(current_sanity - sanity_cost), false);
  updated_resources := jsonb_set(updated_resources, '{effort,current}', to_jsonb(current_effort - effort_cost), false);

  UPDATE public.characters
  SET sheet = jsonb_set(
        jsonb_set(target.sheet, '{resources}', updated_resources, false),
        '{items}', updated_items, false
      ),
      updated_at = now()
  WHERE id = target.id
  RETURNING * INTO target;

  INSERT INTO public.item_uses (
    owner_id, character_id, campaign_id, character_name,
    item_id, item_name, item_kind, costs, quantity_used
  ) VALUES (
    actor_id, target.id, target.campaign_id, target.name,
    requested_item_id, selected->>'name', kind,
    jsonb_build_object('life', life_cost, 'sanity', sanity_cost, 'effort', effort_cost),
    quantity_used
  );

  RETURN target;
END;
$$;

REVOKE ALL ON FUNCTION public.use_character_item(uuid, uuid, text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.use_character_item(uuid, uuid, text) TO service_role;
ALTER PUBLICATION supabase_realtime ADD TABLE public.item_uses;