
import Navbar from "./componentes/navbar/navbar";
import Inicio from "./componentes/inicio/inicio";
import Simulado from "./componentes/simulado/simulado";
import Footer from "./componentes/footer/footer";
import Sobre from "./componentes/sobre/sobre";

function App() {
  return (
    <>
      <Navbar />

      <main>
        <Inicio />
        <Simulado />
        <Sobre />
      </main>

      <Footer />
    </>
  );
}

export default App;
