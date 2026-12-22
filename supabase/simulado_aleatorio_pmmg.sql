-- =====================================================================
-- AIM FOCUS — Simulado Aleatório PMMG (5 questões por matéria = 25 questões)
-- Execute este script no SQL Editor do projeto Supabase (igawypcyyepdxqidbqcm).
-- Não cria tabelas novas e mantém public.gabaritos bloqueada contra leitura direta.
--
-- Distribuição (5 questões de cada matéria):
--   1. Língua Portuguesa:                    5 (materia_id: 1)
--   2. Raciocínio Lógico-Matemático:         5 (materia_id: 8, 2)
--   3. Noções de Direito e Direitos Humanos: 5 (materia_id: 19, 3, 4, 5, 6, 7)
--   4. Literatura:                           5 (materia_id: 17)
--   5. Noções de Língua Inglesa:             5 (materia_id: 18)
-- =====================================================================

-- 1. Conta quantas questões válidas (não anuladas) existem por bloco no banco
CREATE OR REPLACE FUNCTION public.resumo_banco_pmmg()
RETURNS TABLE (
  ordem integer,
  bloco text,
  meta integer,
  disponiveis bigint
)
LANGUAGE sql
SECURITY INVOKER
SET search_path = ''
AS $$
  WITH regras (ordem, bloco, meta, materia_ids) AS (
    VALUES
      (1, 'Língua Portuguesa', 5, ARRAY[1]::bigint[]),
      (2, 'Raciocínio Lógico-Matemático', 5, ARRAY[8, 2]::bigint[]),
      (3, 'Noções de Direito e Direitos Humanos', 5, ARRAY[19, 3, 4, 5, 6, 7]::bigint[]),
      (4, 'Literatura', 5, ARRAY[17]::bigint[]),
      (5, 'Noções de Língua Inglesa', 5, ARRAY[18]::bigint[])
  )
  SELECT
    r.ordem,
    r.bloco,
    r.meta,
    count(q.id) AS disponiveis
  FROM regras r
  LEFT JOIN public.questoes q
    ON q.materia_id = ANY (r.materia_ids)
   AND q.situacao <> 'anulada'
  GROUP BY r.ordem, r.bloco, r.meta
  ORDER BY r.ordem;
$$;

REVOKE ALL ON FUNCTION public.resumo_banco_pmmg() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.resumo_banco_pmmg() TO anon, authenticated;

-- 2. Sorteia até 25 questões aleatórias (5 de cada matéria)
--    (SEM acessar public.gabaritos)
CREATE OR REPLACE FUNCTION public.gerar_simulado_pmmg_50()
RETURNS TABLE (
  id bigint,
  numero integer,
  enunciado text,
  texto_base text,
  situacao text,
  bloco text,
  bloco_ordem integer,
  materia text,
  prova_titulo text,
  ano_curso integer,
  banca text,
  alternativas jsonb
)
LANGUAGE sql
SECURITY INVOKER
SET search_path = ''
AS $$
  WITH selecionadas AS (
    (
      SELECT q.id, 'Língua Portuguesa'::text AS bloco, 1 AS bloco_ordem
      FROM public.questoes q
      WHERE q.materia_id = 1
        AND q.situacao <> 'anulada'
      ORDER BY random()
      LIMIT 5
    )
    UNION ALL
    (
      SELECT q.id, 'Raciocínio Lógico-Matemático'::text AS bloco, 2 AS bloco_ordem
      FROM public.questoes q
      WHERE q.materia_id = ANY (ARRAY[8, 2]::bigint[])
        AND q.situacao <> 'anulada'
      ORDER BY random()
      LIMIT 5
    )
    UNION ALL
    (
      SELECT q.id, 'Noções de Direito e Direitos Humanos'::text AS bloco, 3 AS bloco_ordem
      FROM public.questoes q
      WHERE q.materia_id = ANY (ARRAY[19, 3, 4, 5, 6, 7]::bigint[])
        AND q.situacao <> 'anulada'
      ORDER BY random()
      LIMIT 5
    )
    UNION ALL
    (
      SELECT q.id, 'Literatura'::text AS bloco, 4 AS bloco_ordem
      FROM public.questoes q
      WHERE q.materia_id = 17
        AND q.situacao <> 'anulada'
      ORDER BY random()
      LIMIT 5
    )
    UNION ALL
    (
      SELECT q.id, 'Noções de Língua Inglesa'::text AS bloco, 5 AS bloco_ordem
      FROM public.questoes q
      WHERE q.materia_id = 18
        AND q.situacao <> 'anulada'
      ORDER BY random()
      LIMIT 5
    )
  )
  SELECT
    q.id,
    q.numero,
    q.enunciado,
    q.texto_base,
    q.situacao,
    s.bloco,
    s.bloco_ordem,
    m.nome AS materia,
    p.titulo AS prova_titulo,
    p.ano_curso,
    p.banca,
    coalesce(
      (
        SELECT jsonb_agg(
          jsonb_build_object(
            'id', a.id,
            'letra', trim(a.letra),
            'texto', a.texto
          )
          ORDER BY a.letra
        )
        FROM public.alternativas a
        WHERE a.questao_id = q.id
      ),
      '[]'::jsonb
    ) AS alternativas
  FROM selecionadas s
  JOIN public.questoes q ON q.id = s.id
  JOIN public.materias m ON m.id = q.materia_id
  JOIN public.provas p ON p.id = q.prova_id
  ORDER BY s.bloco_ordem, random();
$$;

REVOKE ALL ON FUNCTION public.gerar_simulado_pmmg_50() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.gerar_simulado_pmmg_50() TO anon, authenticated;

-- 3. Corrige o simulado aleatório no servidor sem expor gabaritos antes da finalização
CREATE OR REPLACE FUNCTION public.corrigir_respostas_aleatorias(
  p_questao_ids bigint[],
  p_respostas jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_total_questoes integer := 0;
  v_total_anuladas integer := 0;
  v_total_validas integer := 0;
  v_respondidas integer := 0;
  v_acertos integer := 0;
  v_erros integer := 0;
  v_aproveitamento numeric(5,2) := 0;
  v_detalhes jsonb := '[]'::jsonb;
  v_resumo_materias jsonb := '[]'::jsonb;
BEGIN
  IF p_questao_ids IS NULL OR cardinality(p_questao_ids) = 0 THEN
    RAISE EXCEPTION 'p_questao_ids deve conter ao menos uma questão.';
  END IF;

  IF cardinality(p_questao_ids) > 100 THEN
    RAISE EXCEPTION 'Limite máximo de 100 questões por simulado.';
  END IF;

  IF p_respostas IS NULL OR jsonb_typeof(p_respostas) <> 'object' THEN
    RAISE EXCEPTION 'p_respostas deve ser um objeto JSON no formato {"questao_id": "A"}.';
  END IF;

  WITH ordem_ids AS (
    SELECT q_id, min(pos) AS ordem
    FROM unnest(p_questao_ids) WITH ORDINALITY AS t(q_id, pos)
    GROUP BY q_id
  ),
  base AS (
    SELECT
      o.ordem,
      q.id AS questao_id,
      q.numero,
      m.nome AS materia,
      CASE
        WHEN q.materia_id = 1 THEN 1
        WHEN q.materia_id = ANY (ARRAY[8, 2]::bigint[]) THEN 2
        WHEN q.materia_id = ANY (ARRAY[19, 3, 4, 5, 6, 7]::bigint[]) THEN 3
        WHEN q.materia_id = 17 THEN 4
        WHEN q.materia_id = 18 THEN 5
        ELSE 6
      END AS bloco_ordem,
      CASE
        WHEN q.materia_id = 1 THEN 'Língua Portuguesa'
        WHEN q.materia_id = ANY (ARRAY[8, 2]::bigint[]) THEN 'Raciocínio Lógico-Matemático'
        WHEN q.materia_id = ANY (ARRAY[19, 3, 4, 5, 6, 7]::bigint[]) THEN 'Noções de Direito e Direitos Humanos'
        WHEN q.materia_id = 17 THEN 'Literatura'
        WHEN q.materia_id = 18 THEN 'Noções de Língua Inglesa'
        ELSE m.nome
      END AS bloco,
      p.titulo AS prova_titulo,
      upper(nullif(trim(p_respostas ->> q.id::text), '')) AS resposta_usuario,
      trim(g.resposta) AS resposta_correta,
      coalesce(g.anulada, false) AS anulada
    FROM ordem_ids o
    JOIN public.questoes q ON q.id = o.q_id
    JOIN public.materias m ON m.id = q.materia_id
    JOIN public.provas p ON p.id = q.prova_id
    LEFT JOIN public.gabaritos g ON g.questao_id = q.id
  ),
  avaliacao AS (
    SELECT
      ordem,
      questao_id,
      numero,
      materia,
      bloco_ordem,
      bloco,
      prova_titulo,
      resposta_usuario,
      resposta_correta,
      anulada,
      (resposta_usuario IS NOT NULL) AS respondida,
      CASE
        WHEN anulada THEN false
        WHEN resposta_usuario IS NOT NULL AND resposta_correta IS NOT NULL
          AND resposta_usuario = resposta_correta THEN true
        ELSE false
      END AS acertou
    FROM base
  )
  SELECT
    count(*),
    count(*) FILTER (WHERE anulada),
    count(*) FILTER (WHERE NOT anulada),
    count(*) FILTER (WHERE NOT anulada AND respondida),
    count(*) FILTER (WHERE NOT anulada AND acertou),
    count(*) FILTER (WHERE NOT anulada AND respondida AND NOT acertou),
    coalesce(
      jsonb_agg(
        jsonb_build_object(
          'questao_id', questao_id,
          'ordem', ordem,
          'numero', ordem,
          'numero_original', numero,
          'materia', materia,
          'bloco', bloco,
          'prova_titulo', prova_titulo,
          'resposta_usuario', resposta_usuario,
          'resposta_correta', CASE WHEN anulada OR respondida THEN resposta_correta ELSE NULL END,
          'anulada', anulada,
          'acertou', acertou
        )
        ORDER BY ordem
      ),
      '[]'::jsonb
    )
  INTO
    v_total_questoes,
    v_total_anuladas,
    v_total_validas,
    v_respondidas,
    v_acertos,
    v_erros,
    v_detalhes
  FROM avaliacao;

  WITH ordem_ids AS (
    SELECT q_id, min(pos) AS ordem
    FROM unnest(p_questao_ids) WITH ORDINALITY AS t(q_id, pos)
    GROUP BY q_id
  ),
  por_bloco AS (
    SELECT
      CASE
        WHEN q.materia_id = 1 THEN 1
        WHEN q.materia_id = ANY (ARRAY[8, 2]::bigint[]) THEN 2
        WHEN q.materia_id = ANY (ARRAY[19, 3, 4, 5, 6, 7]::bigint[]) THEN 3
        WHEN q.materia_id = 17 THEN 4
        WHEN q.materia_id = 18 THEN 5
        ELSE 6
      END AS bloco_ordem,
      CASE
        WHEN q.materia_id = 1 THEN 'Língua Portuguesa'
        WHEN q.materia_id = ANY (ARRAY[8, 2]::bigint[]) THEN 'Raciocínio Lógico-Matemático'
        WHEN q.materia_id = ANY (ARRAY[19, 3, 4, 5, 6, 7]::bigint[]) THEN 'Noções de Direito e Direitos Humanos'
        WHEN q.materia_id = 17 THEN 'Literatura'
        WHEN q.materia_id = 18 THEN 'Noções de Língua Inglesa'
        ELSE m.nome
      END AS bloco,
      count(*) FILTER (WHERE NOT coalesce(g.anulada, false)) AS total_validas,
      count(*) FILTER (
        WHERE NOT coalesce(g.anulada, false)
          AND upper(nullif(trim(p_respostas ->> q.id::text), '')) = trim(g.resposta)
      ) AS acertos
    FROM ordem_ids o
    JOIN public.questoes q ON q.id = o.q_id
    JOIN public.materias m ON m.id = q.materia_id
    LEFT JOIN public.gabaritos g ON g.questao_id = q.id
    GROUP BY bloco_ordem, bloco
    ORDER BY bloco_ordem
  )
  SELECT coalesce(
    jsonb_agg(
      jsonb_build_object(
        'bloco', bloco,
        'acertos', acertos,
        'total_validas', total_validas,
        'aproveitamento',
          CASE
            WHEN total_validas > 0 THEN round((acertos::numeric / total_validas::numeric) * 100, 1)
            ELSE 0
          END
      )
      ORDER BY bloco_ordem
    ),
    '[]'::jsonb
  )
  INTO v_resumo_materias
  FROM por_bloco;

  IF v_total_validas > 0 THEN
    v_aproveitamento := round((v_acertos::numeric / v_total_validas::numeric) * 100, 2);
  END IF;

  RETURN jsonb_build_object(
    'total_questoes', v_total_questoes,
    'total_anuladas', v_total_anuladas,
    'total_validas', v_total_validas,
    'respondidas', v_respondidas,
    'acertos', v_acertos,
    'erros', v_erros,
    'aproveitamento', v_aproveitamento,
    'resumo_materias', v_resumo_materias,
    'detalhes', v_detalhes
  );
END;
$$;

REVOKE ALL ON FUNCTION public.corrigir_respostas_aleatorias(bigint[], jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.corrigir_respostas_aleatorias(bigint[], jsonb) TO anon, authenticated;
