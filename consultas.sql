-- Número de socios-clientes

SELECT COUNT(DISTINCT "dpi") AS total
FROM cartera
WHERE "idInstitucion" = 'inst-001'
AND "mesCorte" = 7
AND "anioCorte" = 2025
AND "estatusCredito" != 'CARTERA SANEADA';