USE pet_saude_clima;

-- 1. Série principal do gráfico (barras agrupadas/empilhadas): total de horas por pessoa e por semana
SELECT
    semana,
    pessoa,
    MIN(data) AS inicio_semana,
    COUNT(*) AS qtd_atividades,
    ROUND(SUM(horas), 1) AS total_horas
FROM atividades
GROUP BY semana, pessoa
ORDER BY semana ASC, pessoa ASC;

-- 2. KPI de total filtrado: soma geral de horas no recorte selecionado (ajuste os filtros conforme necessário)
SELECT
    ROUND(SUM(horas), 1) AS total_geral_horas,
    COUNT(*) AS total_registros
FROM atividades;

-- 3. Comparativo por semana vs. meta de 8h: identifica quais pessoas atingiram ou ficaram abaixo da meta semanal
WITH HorasSemanais AS (
    SELECT
        semana,
        pessoa,
        ROUND(SUM(horas), 1) AS horas_semana
    FROM atividades
    GROUP BY semana, pessoa
)
SELECT
    semana,
    pessoa,
    horas_semana,
    8.0 AS meta_semanal,
    ROUND(horas_semana - 8.0, 1) AS diferenca_meta,
    CASE
        WHEN horas_semana >= 8.0 THEN 'Meta atingida'
        ELSE 'Abaixo da meta'
    END AS status_meta
FROM HorasSemanais
ORDER BY semana ASC, horas_semana DESC, pessoa ASC;

-- 4. Ranking de horas por pessoa: ordena o total acumulado e calcula a diferença vs. meta (8h * semanas distintas)
WITH ResumoPessoa AS (
    SELECT
        pessoa,
        COUNT(DISTINCT semana) AS semanas_ativas,
        ROUND(SUM(horas), 1) AS total_horas
    FROM atividades
    GROUP BY pessoa
)
SELECT
    RANK() OVER (ORDER BY total_horas DESC, pessoa ASC) AS posicao_ranking,
    pessoa,
    semanas_ativas,
    total_horas,
    ROUND(semanas_ativas * 8.0, 1) AS meta_esperada,
    ROUND(total_horas - (semanas_ativas * 8.0), 1) AS diferenca_meta,
    CASE
        WHEN total_horas >= semanas_ativas * 8.0 THEN 'Meta atingida'
        ELSE 'Abaixo da meta'
    END AS status_meta
FROM ResumoPessoa
ORDER BY posicao_ranking ASC, pessoa ASC;

-- 5. Apoio a filtros por status (enviada / pendente): distribuição de horas para auditoria de evidências
SELECT
    status,
    COUNT(*) AS qtd_registros,
    ROUND(SUM(horas), 1) AS total_horas
FROM atividades
GROUP BY status
ORDER BY total_horas DESC;