export default function Header() {
  return (
    <header className="bar">
      <div className="wrap bar-in">
        <a className="mark" href="#top" aria-label="Darshana Weerasooriya – home">
          <span className="mark-ict">ICT</span>
          <span className="mark-name">Darshana Weerasooriya</span>
        </a>
        <nav className="bar-nav" aria-label="Main">
          <a href="#programmes">Programmes</a>
          <a href="#teacher">Your teacher</a>
          <a href="#find">Already registered?</a>
          <a href="#register" className="btn btn-line btn-sm">Register</a>
        </nav>
      </div>
    </header>
  );
}
