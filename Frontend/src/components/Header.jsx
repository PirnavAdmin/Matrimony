
import { Link } from "react-router-dom";
import { Phone } from "lucide-react";

function Header() {
  return (
    <header className="header">
      <div className="logo" aria-label="TwoHearts">
        Two<span>Hearts</span>
      </div>

      <nav>
        <Link to="/">Home</Link>
        <Link to="/login">Login</Link>
        <a className="header-help-phone" href="tel:+917825863042" aria-label="Call for payment related queries at 7825863042">
          <span>For payment related queries:</span> <Phone size={16} /> <span>7825863042</span>
        </a>
        <Link to="/register" className="nav-btn">
          Register
        </Link>
      </nav>
    </header>
  );
}

export default Header;
