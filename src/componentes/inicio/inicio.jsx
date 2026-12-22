import "./inicio.css";

function Inicio() {
  return (
    <section className="inicio" id="inicio">
      <div className="inicio-content">
        <span className="inicio-tag">
          PLATAFORMA DE PREPARAÇÃO
        </span>

        <h1>
          FOCO NO <span className="destaque">OBJETIVO.</span>
          <br />
          PREPARAÇÃO ATÉ A <span className="destaque">APROVAÇÃO.</span>
        </h1>

        <p>
          Treine seus conhecimentos, teste seus limites
          e acompanhe sua evolução rumo à PMMG.
        </p>

        <a href="#simulado" className="inicio-button">
          COMEÇAR AGORA →
        </a>
      </div>
    </section>
  );
}

export default Inicio;