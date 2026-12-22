import type { Programme } from '../types';

interface Props {
  onChoose: (p: Programme) => void;
}

export default function Programmes({ onChoose }: Props) {
  return (
    <section className="section" id="programmes">
      <div className="wrap">
        <p className="kicker" data-reveal>Programmes</p>
        <h2 data-reveal>Two ways to learn with me</h2>

        <div className="panels">
          <article className="panel panel-featured" data-reveal>
            <p className="badge">New batch</p>
            <h3>2029 A/L ICT</h3>
            <p className="panel-text">
              Start A/L ICT from the beginning with the new 2029 batch. 2028 and 2027 students can register too.
            </p>
            <ul className="list">
              <li>Full syllabus and notes</li>
              <li>Past paper discussion</li>
              <li>Sinhala and English medium</li>
            </ul>
            <button className="btn btn-gold" type="button" onClick={() => onChoose('al')}>
              Register for A/L
            </button>
          </article>

          <article className="panel" data-reveal>
            <p className="badge badge-quiet">Grades 6–11</p>
            <h3>O/L ICT</h3>
            <p className="panel-text">
              Regular live ICT classes that build up step by step to the O/L paper.
            </p>
            <ul className="list">
              <li>Full syllabus and notes</li>
              <li>Past paper discussion</li>
              <li>Sinhala and English medium</li>
            </ul>
            <button className="btn btn-line" type="button" onClick={() => onChoose('ol')}>
              Register for O/L
            </button>
          </article>
        </div>
      </div>
    </section>
  );
}
