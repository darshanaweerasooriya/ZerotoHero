const items = [
  { n: '01', title: 'Full syllabus', text: 'Every unit of the syllabus, taught live online and in order.' },
  { n: '02', title: 'Notes', text: 'Clear notes to revise from, shared with your group.' },
  { n: '03', title: 'Past paper discussion', text: 'Past papers worked through together, so the exam feels familiar.' },
];

export default function Benefits() {
  return (
    <section className="section section-tint">
      <div className="wrap">
        <p className="kicker" data-reveal>What you get</p>
        <h2 data-reveal>Everything you need for the exam</h2>
        <div className="trio">
          {items.map((i) => (
            <div className="trio-item" key={i.n} data-reveal>
              <span className="num">{i.n}</span>
              <h3>{i.title}</h3>
              <p>{i.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
