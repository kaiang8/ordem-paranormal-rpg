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
  )
);