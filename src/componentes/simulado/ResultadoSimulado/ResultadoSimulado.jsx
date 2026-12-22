import { useState } from "react";
import "./ResultadoSimulado.css";

function ResultadoSimulado({ prova, resultado, onRefazer, onTrocarProva }) {
  const [mostrarGabarito, setMostrarGabarito] = useState(false);

  const aproveitamento = Number(resultado?.aproveitamento ?? 0);
  const naoRespondidas =
    (resultado?.total_validas ?? 0) - (resultado?.respondidas ?? 0);
  const resumoMaterias = Array.isArray(resultado?.resumo_materias)
    ? resultado.resumo_materias
    : [];

  return (
    <div className="simulado-card">
      <div className="simulado-topo">
        <span>RESULTADO FINAL</span>
        <span>{prova.banca}</span>
      </div>

      <h2 className="resultado-titulo">{prova.titulo}</h2>

      <div className="resultado-resumo">
        <div className="resultado-destaque">
          <span className="resultado-valor">{aproveitamento.toFixed(1)}%</span>
          <span className="resultado-label">Aproveitamento</span>
        </div>

        <div className="resultado-grade">
          <div className="resultado-metrica">
            <strong>
              {resultado.acertos}/{resultado.total_validas}
            </strong>
            <span>Acertos</span>
          </div>
          <div className="resultado-metrica">
            <strong>{resultado.erros}</strong>
            <span>Erros</span>
          </div>
          {naoRespondidas > 0 && (
            <div className="resultado-metrica">
              <strong>{naoRespondidas}</strong>
              <span>Em branco</span>
            </div>
          )}
          {resultado.total_anuladas > 0 && (
            <div className="resultado-metrica">
              <strong>{resultado.total_anuladas}</strong>
              <span>Anuladas</span>
            </div>
          )}
        </div>
      </div>

      <div className="simulado-progresso" aria-label={`Aproveitamento de ${aproveitamento}%`}>
        <div style={{ width: `${Math.min(100, Math.max(0, aproveitamento))}%` }} />
      </div>

      {resumoMaterias.length > 0 && (
        <div className="resultado-materias">
          <h3>Desempenho por matéria</h3>
          <div className="resultado-materias-lista">
            {resumoMaterias.map((item) => (
              <div key={item.bloco} className="resultado-materia-item">
                <div className="resultado-materia-topo">
                  <span>{item.bloco}</span>
                  <strong>
                    {item.acertos}/{item.total_validas} ({Number(item.aproveitamento).toFixed(0)}%)
                  </strong>
                </div>
                <div className="resultado-materia-barra">
                  <div
                    style={{
                      width: `${Math.min(100, Math.max(0, Number(item.aproveitamento)))}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="resultado-gabarito-topo">
        <button
          type="button"
          className="btn-secundario"
          onClick={() => setMostrarGabarito((aberto) => !aberto)}
        >
          {mostrarGabarito ? "OCULTAR CORREÇÃO" : "VER CORREÇÃO POR QUESTÃO"}
        </button>
      </div>

      {mostrarGabarito && Array.isArray(resultado.detalhes) && (
        <div className="gabarito-lista">
          {resultado.detalhes.map((item) => {
            let statusClasse = "em-branco";
            let statusTexto = "Em branco";

            if (item.anulada) {
              statusClasse = "anulada";
              statusTexto = "Anulada";
            } else if (item.acertou) {
              statusClasse = "acertou";
              statusTexto = "Acertou";
            } else if (item.resposta_usuario) {
              statusClasse = "errou";
              statusTexto = "Errou";
            }

            return (
              <div key={item.questao_id} className={`gabarito-item ${statusClasse}`}>
                <span className="gabarito-numero">Q{item.numero}</span>
                <div className="gabarito-info">
                  <span className="gabarito-resp">
                    Sua: <strong>{item.resposta_usuario ?? "-"}</strong>
                    {item.resposta_correta && (
                      <>
                        {" "}
                        · Gabarito: <strong>{item.resposta_correta}</strong>
                      </>
                    )}
                  </span>
                  {(item.bloco || item.prova_titulo) && (
                    <span className="gabarito-origem">
                      {[item.bloco, item.prova_titulo].filter(Boolean).join(" · ")}
                    </span>
                  )}
                </div>
                <span className="gabarito-status">{statusTexto}</span>
              </div>
            );
          })}
        </div>
      )}

      <div className="simulado-acoes">
        <button type="button" className="btn-secundario" onClick={onTrocarProva}>
          ← INÍCIO
        </button>
        <button type="button" className="btn-primario" onClick={onRefazer}>
          NOVO SORTEIO
        </button>
      </div>
    </div>
  );
}

export default ResultadoSimulado;
