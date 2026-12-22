import { supabase, supabaseConfigurado } from "../supabase";

function garantirConexao() {
  if (!supabaseConfigurado || !supabase) {
    throw new Error(
      "Supabase não está configurado. Verifique VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY no arquivo .env.local."
    );
  }
}

export async function buscarResumoBancoPmmg() {
  garantirConexao();

  const { data, error } = await supabase.rpc("resumo_banco_pmmg");

  if (error) {
    return null;
  }

  return data ?? [];
}

const QUESTOES_POR_MATERIA = 5;

function embaralhar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export async function gerarSimuladoPmmg50() {
  garantirConexao();

  const { data, error } = await supabase.rpc("gerar_simulado_pmmg_50");

  if (error) {
    const mensagem = error.message ?? "";

    if (
      error.code === "PGRST202" ||
      mensagem.includes("gerar_simulado_pmmg_50")
    ) {
      throw new Error(
        "Função gerar_simulado_pmmg_50 ainda não existe no Supabase. Rode o arquivo supabase/simulado_aleatorio_pmmg.sql no SQL Editor."
      );
    }

    throw new Error("Não foi possível gerar o simulado aleatório agora.");
  }

  const mapeadas = (data ?? []).map((questao) => ({
    id: questao.id,
    numero: questao.numero,
    enunciado: questao.enunciado,
    textoBase: questao.texto_base,
    situacao: questao.situacao,
    blocoOrdem: questao.bloco_ordem ?? 99,
    materia: questao.bloco ?? questao.materia ?? "Geral",
    provaTitulo: questao.prova_titulo ?? "",
    anoCurso: questao.ano_curso ?? null,
    banca: questao.banca ?? "",
    alternativas: [...(questao.alternativas ?? [])].sort((a, b) =>
      a.letra.localeCompare(b.letra)
    ),
  }));

  // Garante exatamente até 5 questões aleatórias por matéria (mesmo se o SQL antigo ainda estiver ativo).
  const porMateria = new Map();
  for (const questao of mapeadas) {
    const chave = questao.materia;
    if (!porMateria.has(chave)) {
      porMateria.set(chave, []);
    }
    porMateria.get(chave).push(questao);
  }

  return [...porMateria.values()]
    .flatMap((grupo) => embaralhar(grupo).slice(0, QUESTOES_POR_MATERIA))
    .sort((a, b) => a.blocoOrdem - b.blocoOrdem);
}

export async function corrigirRespostasAleatorias(questaoIds, respostas) {
  garantirConexao();

  const { data, error } = await supabase.rpc("corrigir_respostas_aleatorias", {
    p_questao_ids: questaoIds,
    p_respostas: respostas,
  });

  if (error) {
    throw new Error(
      "Não foi possível corrigir o simulado aleatório agora. Tente novamente."
    );
  }

  return data;
}
