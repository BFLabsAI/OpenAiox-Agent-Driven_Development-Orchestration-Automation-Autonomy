SELECT
  e.*,
  e.full_payload
FROM public.events_itarget_api e
WHERE e.person_id = {{ $json.person_id }}
  AND e.payment_plan_id IS NOT NULL
  AND NOT EXISTS (
    SELECT 1
    FROM public.subscriptions_itarget_api s
    WHERE s.person_id = e.person_id
      AND s.status IN (1, 2)
      AND s.activity_schedule_id = e.id
  )
ORDER BY e.start_date ASC;
