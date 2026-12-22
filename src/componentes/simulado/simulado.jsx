import { useEffect, useState } from "react";
import {
  buscarResumoBancoPmmg,
  corrigirRespostasAleatorias,
  gerarSimuladoPmmg50,
} from "../../services/simuladoService";
import "./simulado.css";
import EnunciadoQuestao from "./EnunciadoQuestao/EnunciadoQuestao";
import InicioSimulado from "./InicioSimulado/InicioSimulado";
import ResultadoSimulado from "./ResultadoSimulado/ResultadoSimulado";

const PROVA_ALEATORIA = {
  id: null,
  titulo: "Simulado Aleatório PMMG",
  banca: "Sorteio oficial",
  tipo: "aleatorio",
};

function Simulado() {
  const [resumoBanco, setResumoBanco] = useState(null);
  const [erroInicio, setErroInicio] = useState("");

  const [emSimulado, setEmSimulado] = useState(false);
  const [questoes, setQuestoes] = useState([]);
  const [carregandoQuestoes, setCarregandoQuestoes] = useState(false);

  const [indiceAtual, setIndiceAtual] = useState(0);
  const [respostas, setRespostas] = useState({});
  const [corrigindo, setCorrigindo] = useState(false);
  const [erroCorrecao, setErroCorrecao] = useState("");
  const [resultado, setResultado] = useState(null);

  useEffect(() => {
    let ativo = true;

    async function carregarResumo() {
      const resumo = await buscarResumoBancoPmmg();
      if (ativo) setResumoBanco(resumo);
    }

    carregarResumo();

    return () => {
      ativo = false;
    };
  }, []);

  function limparEstadoDaProva() {
    setQuestoes([]);
    setIndiceAtual(0);
    setRespostas({});
    setResultado(null);
    setErroCorrecao("");
    setErroInicio("");
  }

  async function iniciarSimuladoAleatorio() {
    limparEstadoDaProva();
    setEmSimulado(true);
    setCarregandoQuestoes(true);

    try {
      const listaQuestoes = await gerarSimuladoPmmg50();
      if (listaQuestoes.length === 0) {
        setEmSimulado(false);
        setErroInicio(
          "Ainda não há questões válidas cadastradas para montar o simulado."
        );
        return;
      }
      setQuestoes(listaQuestoes);
    } catch (error) {
      setEmSimulado(false);
      setErroInicio(error.message);
    } finally {
      setCarregandoQuestoes(false);
    }
  }

  function voltarParaInicio() {
    setEmSimulado(false);
    limparEstadoDaProva();
  }

  function selecionarAlternativa(questaoId, letra) {
    setRespostas((anteriores) => ({
      ...anteriores,
      [questaoId]: letra,
    }));
  }

  function voltarQuestao() {
    if (indiceAtual > 0) {
      setIndiceAtual((atual) => atual - 1);
      setErroCorrecao("");
    }
  }

  async function avancarOuFinalizar() {
    const ehUltima = indiceAtual === questoes.length - 1;

    if (!ehUltima) {
      setIndiceAtual((atual) => atual + 1);
      setErroCorrecao("");
      return;
    }

    setCorrigindo(true);
    setErroCorrecao("");

    try {
      const resumo = await corrigirRespostasAleatorias(
        questoes.map((q) => q.id),
        respostas
      );
      setResultado(resumo);
    } catch (error) {
      setErroCorrecao(error.message);
    } finally {
      setCorrigindo(false);
    }
  }

  if (!emSimulado) {
    return (
      <section className="simulado" id="simulado">
        <InicioSimulado
          resumoBanco={resumoBanco}
          erro={erroInicio}
          onGerarAleatorio={iniciarSimuladoAleatorio}
        />
      </section>
    );
  }

  if (carregandoQuestoes) {
    return (
      <section className="simulado" id="simulado">
        <div className="simulado-card simulado-estado">
          <span className="simulado-tag">{PROVA_ALEATORIA.titulo}</span>
          <h2>Sorteando questões...</h2>
          <p className="simulado-texto">Preparando o seu simulado.</p>
        </div>
      </section>
    );
  }

  if (resultado) {
    return (
      <section className="simulado" id="simulado">
        <ResultadoSimulado
          prova={PROVA_ALEATORIA}
          resultado={resultado}
          onRefazer={iniciarSimuladoAleatorio}
          onTrocarProva={voltarParaInicio}
        />
      </section>
    );
  }

  const questao = questoes[indiceAtual];
  const respostaAtual = respostas[questao.id];
  const ehAnulada = questao.situacao === "anulada";
  const ehUltima = indiceAtual === questoes.length - 1;
  const progresso = ((indiceAtual + 1) / questoes.length) * 100;
  const totalRespondidas = Object.keys(respostas).length;

  return (
    <section className="simulado" id="simulado">
      <div className="simulado-card">
        <div className="simulado-barra-superior">
          <button
            type="button"
            className="simulado-voltar-lista"
            onClick={voltarParaInicio}
          >
            ← {PROVA_ALEATORIA.titulo}
          </button>
          {questao.provaTitulo && (
            <span className="simulado-origem">
              {questao.provaTitulo}
              {questao.anoCurso ? ` · ${questao.anoCurso}` : ""}
            </span>
          )}
        </div>

        <div className="simulado-topo">
          <span>{questao.materia.toUpperCase()}</span>
          <span>
            QUESTÃO {indiceAtual + 1} DE {questoes.length}
          </span>
        </div>

        <div className="simulado-progresso" aria-label={`Progresso: ${Math.round(progresso)}%`}>
          <div style={{ width: `${progresso}%` }} />
        </div>

        {ehAnulada && (
          <p className="simulado-aviso-anulada" role="status">
            Questão anulada no gabarito oficial. Você pode avançar para a próxima.
          </p>
        )}

        {questao.textoBase && (
          <details key={questao.id} className="simulado-texto-base">
            <summary>Ver texto de apoio</summary>
            <div className="simulado-texto-base-conteudo">{questao.textoBase}</div>
          </details>
        )}

        <EnunciadoQuestao texto={questao.enunciado} />

        <div className="simulado-alternativas">
          {questao.alternativas.map((alternativa) => {
            const selecionada = respostaAtual === alternativa.letra;

            return (
              <button
                key={alternativa.id}
                type="button"
                className={selecionada ? "selecionada" : ""}
                aria-pressed={selecionada}
                disabled={ehAnulada || corrigindo}
                onClick={() => selecionarAlternativa(questao.id, alternativa.letra)}
              >
                <span>{alternativa.letra}</span>
                {alternativa.texto}
              </button>
            );
          })}
        </div>

        {erroCorrecao && (
          <p className="simulado-erro" role="alert">
            {erroCorrecao}
          </p>
        )}

        <div className="simulado-acoes">
          <button
            type="button"
            className="btn-secundario"
            onClick={voltarQuestao}
            disabled={indiceAtual === 0 || corrigindo}
          >
            ← VOLTAR
          </button>

          <span className="simulado-respondidas">
            {totalRespondidas}/{questoes.length} respondidas
          </span>

          <button
            type="button"
            className="btn-primario"
            onClick={avancarOuFinalizar}
            disabled={corrigindo}
          >
            {corrigindo ? "CORRIGINDO..." : ehUltima ? "FINALIZAR" : "PRÓXIMA →"}
          </button>
        </div>
      </div>
    </section>
  );
}

export default Simulado;
