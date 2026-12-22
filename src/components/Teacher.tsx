export default function Teacher() {
  return (
    <section className="section section-tint" id="teacher">
      <div className="wrap teacher">
        <div data-reveal>
          <p className="kicker">Your teacher</p>
          <h2>Darshana Weerasooriya</h2>
          <p className="lead small-lead">
            BSc (Hons) in Software Engineering and a Diploma in ICT. I work in the industry and I’m a visiting lecturer,
            so what you learn in class is tied to how ICT is really used.
          </p>
        </div>
        <ul className="creds" data-reveal>
          <li><span>Degree</span>BSc (Hons) Software Engineering</li>
          <li><span>Diploma</span>Dip in ICT</li>
          <li><span>Experience</span>Industry professional</li>
          <li><span>Teaching</span>Visiting lecturer</li>
        </ul>
      </div>
    </section>
  );
}
