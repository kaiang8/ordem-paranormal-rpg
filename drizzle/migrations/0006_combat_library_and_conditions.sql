CREATE TABLE public.creatures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid(),
  name text NOT NULL,
  image text NOT NULL DEFAULT '',
  data jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.creatures TO authenticated;
GRANT ALL ON public.creatures TO service_role;
ALTER TABLE public.creatures ENABLE ROW LEVEL SECURITY;
CREATE POLICY creatures_select ON public.creatures FOR SELECT TO authenticated
  USING (owner_id = (SELECT auth.uid()));
CREATE POLICY creatures_insert ON public.creatures FOR INSERT TO authenticated
  WITH CHECK (owner_id = (SELECT auth.uid()));
CREATE POLICY creatures_update ON public.creatures FOR UPDATE TO authenticated
  USING (owner_id = (SELECT auth.uid()))
  WITH CHECK (owner_id = (SELECT auth.uid()));
CREATE POLICY creatures_delete ON public.creatures FOR DELETE TO authenticated
  USING (owner_id = (SELECT auth.uid()));
CREATE INDEX creatures_owner_created_idx ON public.creatures (owner_id, created_at DESC);

CREATE TABLE public.combats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  round integer NOT NULL DEFAULT 1,
  turn_index integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.combats TO authenticated;
GRANT ALL ON public.combats TO service_role;
ALTER TABLE public.combats ENABLE ROW LEVEL SECURITY;
CREATE POLICY combats_select ON public.combats FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.campaigns AS campaign
    WHERE campaign.id = combats.campaign_id
      AND campaign.owner_id = (SELECT auth.uid())
  ));
CREATE POLICY combats_insert ON public.combats FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.campaigns AS campaign
    WHERE campaign.id = combats.campaign_id
      AND campaign.owner_id = (SELECT auth.uid())
  ));
CREATE POLICY combats_update ON public.combats FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.campaigns AS campaign
    WHERE campaign.id = combats.campaign_id
      AND campaign.owner_id = (SELECT auth.uid())
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.campaigns AS campaign
    WHERE campaign.id = combats.campaign_id
      AND campaign.owner_id = (SELECT auth.uid())
  ));
CREATE POLICY combats_delete ON public.combats FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.campaigns AS campaign
    WHERE campaign.id = combats.campaign_id
      AND campaign.owner_id = (SELECT auth.uid())
  ));
CREATE INDEX combats_campaign_id_idx ON public.combats (campaign_id);
CREATE UNIQUE INDEX combats_one_active_per_campaign_idx ON public.combats (campaign_id) WHERE active;

CREATE TABLE public.combatants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  combat_id uuid NOT NULL REFERENCES public.combats(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('character', 'creature')),
  character_id uuid REFERENCES public.characters(id) ON DELETE CASCADE,
  creature_id uuid REFERENCES public.creatures(id) ON DELETE SET NULL,
  name text NOT NULL,
  initiative integer NOT NULL DEFAULT 0,
  position integer NOT NULL DEFAULT 0,
  life_current integer NOT NULL DEFAULT 0,
  life_max integer NOT NULL DEFAULT 0,
  data jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.combatants TO authenticated;
GRANT ALL ON public.combatants TO service_role;
ALTER TABLE public.combatants ENABLE ROW LEVEL SECURITY;
CREATE POLICY combatants_select ON public.combatants FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.combats AS combat
    JOIN public.campaigns AS campaign ON campaign.id = combat.campaign_id
    WHERE combat.id = combatants.combat_id
      AND campaign.owner_id = (SELECT auth.uid())
  ));
CREATE POLICY combatants_insert ON public.combatants FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.combats AS combat
    JOIN public.campaigns AS campaign ON campaign.id = combat.campaign_id
    WHERE combat.id = combatants.combat_id
      AND campaign.owner_id = (SELECT auth.uid())
  ));
CREATE POLICY combatants_update ON public.combatants FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.combats AS combat
    JOIN public.campaigns AS campaign ON campaign.id = combat.campaign_id
    WHERE combat.id = combatants.combat_id
      AND campaign.owner_id = (SELECT auth.uid())
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.combats AS combat
    JOIN public.campaigns AS campaign ON campaign.id = combat.campaign_id
    WHERE combat.id = combatants.combat_id
      AND campaign.owner_id = (SELECT auth.uid())
  ));
CREATE POLICY combatants_delete ON public.combatants FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.combats AS combat
    JOIN public.campaigns AS campaign ON campaign.id = combat.campaign_id
    WHERE combat.id = combatants.combat_id
      AND campaign.owner_id = (SELECT auth.uid())
  ));
CREATE INDEX combatants_combat_position_idx ON public.combatants (combat_id, position);
CREATE INDEX combatants_character_id_idx ON public.combatants (character_id);
CREATE INDEX combatants_creature_id_idx ON public.combatants (creature_id);

CREATE TABLE public.conditions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid(),
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  effects jsonb NOT NULL DEFAULT '[]',
  source_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.conditions TO authenticated;
GRANT ALL ON public.conditions TO service_role;
ALTER TABLE public.conditions ENABLE ROW LEVEL SECURITY;
CREATE POLICY conditions_select ON public.conditions FOR SELECT TO authenticated
  USING (true);
CREATE POLICY conditions_insert ON public.conditions FOR INSERT TO authenticated
  WITH CHECK (owner_id = (SELECT auth.uid()));
CREATE POLICY conditions_update ON public.conditions FOR UPDATE TO authenticated
  USING (owner_id = (SELECT auth.uid()))
  WITH CHECK (owner_id = (SELECT auth.uid()));
CREATE POLICY conditions_delete ON public.conditions FOR DELETE TO authenticated
  USING (owner_id = (SELECT auth.uid()));
CREATE INDEX conditions_name_idx ON public.conditions (name);
CREATE INDEX conditions_owner_id_idx ON public.conditions (owner_id);

CREATE TABLE public.applied_conditions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  character_id uuid REFERENCES public.characters(id) ON DELETE CASCADE,
  combatant_id uuid REFERENCES public.combatants(id) ON DELETE CASCADE,
  condition_key text NOT NULL,
  snapshot jsonb NOT NULL,
  duration_rounds integer,
  applied_round integer,
  note text NOT NULL DEFAULT '',
  applied_by uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (character_id IS NOT NULL OR combatant_id IS NOT NULL)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.applied_conditions TO authenticated;
GRANT ALL ON public.applied_conditions TO service_role;
ALTER TABLE public.applied_conditions ENABLE ROW LEVEL SECURITY;
CREATE POLICY applied_conditions_select ON public.applied_conditions FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.campaigns AS campaign
      WHERE campaign.id = applied_conditions.campaign_id
        AND campaign.owner_id = (SELECT auth.uid())
    )
    OR EXISTS (
      SELECT 1 FROM public.characters AS character
      WHERE character.id = applied_conditions.character_id
        AND character.owner_id = (SELECT auth.uid())
    )
  );
CREATE POLICY applied_conditions_insert ON public.applied_conditions FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.campaigns AS campaign
    WHERE campaign.id = applied_conditions.campaign_id
      AND campaign.owner_id = (SELECT auth.uid())
  ));
CREATE POLICY applied_conditions_update ON public.applied_conditions FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.campaigns AS campaign
    WHERE campaign.id = applied_conditions.campaign_id
      AND campaign.owner_id = (SELECT auth.uid())
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.campaigns AS campaign
    WHERE campaign.id = applied_conditions.campaign_id
      AND campaign.owner_id = (SELECT auth.uid())
  ));
CREATE POLICY applied_conditions_delete ON public.applied_conditions FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.campaigns AS campaign
    WHERE campaign.id = applied_conditions.campaign_id
      AND campaign.owner_id = (SELECT auth.uid())
  ));
CREATE INDEX applied_conditions_campaign_id_idx ON public.applied_conditions (campaign_id);
CREATE INDEX applied_conditions_character_id_idx ON public.applied_conditions (character_id);
CREATE INDEX applied_conditions_combatant_id_idx ON public.applied_conditions (combatant_id);

ALTER PUBLICATION supabase_realtime ADD TABLE public.combats;
ALTER PUBLICATION supabase_realtime ADD TABLE public.combatants;
ALTER PUBLICATION supabase_realtime ADD TABLE public.applied_conditions;

ALTER POLICY portraits_read ON storage.objects TO authenticated USING (
  bucket_id = 'portraits'
  AND (
    (storage.foldername(name))[1] = (SELECT auth.uid())::text
    OR EXISTS (
      SELECT 1
      FROM public.characters AS character
      JOIN public.campaigns AS campaign ON campaign.id = character.campaign_id
      WHERE character.sheet->>'portrait' = storage.objects.name
        AND (storage.foldername(storage.objects.name))[1] = character.owner_id::text
        AND campaign.owner_id = (SELECT auth.uid())
    )
    OR EXISTS (
      SELECT 1
      FROM public.characters AS c
      JOIN public.campaigns AS campaign ON campaign.id = c.campaign_id
      WHERE c.sheet->'items' @> jsonb_build_array(jsonb_build_object('image', storage.objects.name))
        AND (storage.foldername(storage.objects.name))[1] = c.owner_id::text
        AND campaign.owner_id = (SELECT auth.uid())
    )
  )
);