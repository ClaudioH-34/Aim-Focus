import "./InicioSimulado.css";

const MATERIAS_PMMG = [
  {
    bloco: "Língua Portuguesa",
    meta: 5,
    resumo:
      "Interpretação de textos, concordância, crase, pontuação, ortografia e classes de palavras.",
  },
  {
    bloco: "Raciocínio Lógico-Matemático",
    meta: 5,
    resumo:
      "Lógica proposicional, equações, porcentagem, proporcionalidade, geometria e estatística básica.",
  },
  {
    bloco: "Noções de Direito e Direitos Humanos",
    meta: 5,
    resumo:
      "CF/88 (princípios, direitos e garantias, segurança pública), LINDB, DUDH e Convenção Americana.",
  },
  {
    bloco: "Literatura",
    meta: 5,
    resumo: "Obras indicadas no edital vigente.",
  },
  {
    bloco: "Noções de Língua Inglesa",
    meta: 5,
    resumo: "Interpretação de texto e vocabulário em contexto.",
  },
];

function InicioSimulado({ resumoBanco, erro, onGerarAleatorio }) {
  const mapaDisponiveis = new Map(
    (resumoBanco ?? []).map((item) => [item.bloco, Number(item.disponiveis ?? 0)])
  );

  const totalDisponiveis = resumoBanco
    ? resumoBanco.reduce(
        (soma, item) => soma + Math.min(Number(item.disponiveis ?? 0), 5),
        0
      )
    : null;

  const semQuestoesNoBanco = resumoBanco !== null && totalDisponiveis === 0;

  return (
    <div className="simulado-card">
      <div className="simulado-card-logo">
        <img
          src="/imagens/aim-focus-logo.jpg"
          alt="AIM FOCUS"
          className="simulado-logo-img"
        />
      </div>

      <div className="regras-lista">
        {MATERIAS_PMMG.map((materia) => {
          const disponiveis = resumoBanco
            ? mapaDisponiveis.get(materia.bloco) ?? 0
            : null;
          const faltaBanco = disponiveis !== null && disponiveis < materia.meta;

          return (
            <div key={materia.bloco} className="regra-item">
              <div className="regra-info">
                <strong>{materia.bloco}</strong>
                <span>{materia.resumo}</span>
              </div>
              <div className="regra-qtd">
                <span className="regra-meta">{materia.meta}</span>
                {disponiveis !== null && (
                  <small className={faltaBanco ? "regra-aviso" : ""}>
                    {disponiveis} no banco
                  </small>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {erro && (
        <p className="simulado-erro simulado-erro-inicio" role="alert">
          {erro}
        </p>
      )}

      <div className="inicio-simulado-acoes">
        <button
          type="button"
          className="btn-primario btn-gerar-simulado"
          onClick={onGerarAleatorio}
          disabled={semQuestoesNoBanco}
        >
          {semQuestoesNoBanco
            ? "SEM QUESTÕES NO BANCO"
            : "GERAR SIMULADO ALEATÓRIO →"}
        </button>
      </div>
    </div>
  );
}

export default InicioSimulado;
