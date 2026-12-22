import "./navbar.css";

function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-links">
          <a href="#inicio">INÍCIO</a>
          <a href="#simulado">SIMULADO</a>
          <a href="#projetos">SOBRE</a>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
