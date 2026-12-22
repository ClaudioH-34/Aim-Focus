import {
  BookOpen,
  ClipboardCheck,
  ChartNoAxesColumnIncreasing
} from "lucide-react";

import "./sobre.css";

function Sobre() {
  return (
    <div className="sobre" id="projetos">
      <h2>
        Mais que <span className="destaque">estudar.</span> É se preparar
        para conquistar seu <span className="destaque">objetivo.</span>
      </h2>

      <p>
        Prepare-se para o concurso com questões, simulados e conteúdos
        direcionados. Teste seus conhecimentos, acompanhe seu desempenho
        e evolua a cada estudo.
      </p>

      <div className="cards">
        <div className="card">
          <BookOpen className="icone" />
          <h3>Questões</h3>
          <p>Pratique com questões de concurso.</p>
        </div>

        <div className="card">
          <ClipboardCheck className="icone" />
          <h3 className="titulo">Simulados</h3>
          <p>Teste seus conhecimentos.</p>
        </div>

        <div className="card">
          <ChartNoAxesColumnIncreasing className="icone" />
          <h3>Desempenho</h3>
          <p>Acompanhe sua evolução.</p>
        </div>
      </div>
    </div>
  );
}

export default Sobre;