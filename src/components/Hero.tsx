import type { Programme } from '../types';

interface Props {
  onChoose: (p: Programme) => void;
}

export default function Hero({ onChoose }: Props) {
  return (
    <section className="hero" id="top">
      <div className="wrap hero-in">
        <div className="hero-copy" data-reveal>
          <h1>Learn ICT. Think beyond. Build your future.</h1>
          <p className="lead">
            Live online ICT classes for O/L students and the new 2029 A/L batch, in Sinhala and English medium.
          </p>
          <div className="cta">
            <button className="btn btn-gold" type="button" onClick={() => onChoose('al')}>
              Explore 2029 A/L ICT
            </button>
            <a className="btn btn-line" href="#programmes">
              Explore All Classes
            </a>
          </div>
        </div>

        <figure className="portrait" data-reveal>
          <div className="portrait-frame">
            <img src="/darshana.jpg" alt="Darshana Weerasooriya" width={450} height={600} />
          </div>
          <figcaption>
            <span>Darshana Weerasooriya</span>
            BSc (Hons) Software Engineering · Dip in ICT
          </figcaption>
        </figure>
      </div>

      <ul className="wrap facts" aria-label="Highlights">
        <li><strong>Live</strong> online</li>
        <li><strong>Sinhala</strong> &amp; English medium</li>
        <li><strong>Whole</strong> syllabus</li>
        <li><strong>Grade 6</strong> to A/L</li>
      </ul>
    </section>
  );
}
