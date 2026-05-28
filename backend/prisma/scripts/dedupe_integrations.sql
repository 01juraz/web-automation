WITH ranked AS (
  SELECT id, "userId", type,
         ROW_NUMBER() OVER (PARTITION BY "userId", type ORDER BY "updatedAt" DESC, "createdAt" DESC) AS rn
  FROM integrations
)
DELETE FROM integrations
WHERE id IN (SELECT id FROM ranked WHERE rn > 1);

