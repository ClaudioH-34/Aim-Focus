
import "./footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">

        <div className="footer-brand">
          <h2>
            AIM <span>FOCUS</span>
          </h2>
          <p>FOCO NO OBJETIVO. PREPARAÇÃO ATÉ A APROVAÇÃO.</p>
        </div>

        <nav className="footer-links">
          <a href="#inicio">INÍCIO</a>
          <a href="#simulado">SIMULADOS</a>
        </nav>

        <div className="footer-social">
          <a
            href="https://instagram.com/SEU_INSTAGRAM"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
            </svg>
          </a>

          <a
            href="https://wa.me/55SEUNUMERO"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5Z" />
              <path d="M9 9.5c.5 2 2 3.5 4 4l1.2-1.2 2 1" />
            </svg>
          </a>
        </div>

      </div>

      <div className="footer-bottom">
        <p>© 2026 AIM FOCUS. TODOS OS DIREITOS RESERVADOS.</p>
        <span>FEITO PARA QUEM TEM UM OBJETIVO.</span>
      </div>
    </footer>
  );
}

export default Footer;
