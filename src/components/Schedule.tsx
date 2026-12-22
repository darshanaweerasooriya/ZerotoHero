import { gradeLabel } from '../config';
import { timetable } from '../data/timetable';

interface Props {
  grade: number;
}

/** The class times for ONE grade – shown after registering or signing back in. */
export default function Schedule({ grade }: Props) {
  const sessions = timetable.find((g) => g.grade === grade)?.sessions ?? [];

  return (
    <div className="sched">
      <h4>
        Weekly class times · {gradeLabel(grade)}
      </h4>

      {sessions.length > 0 ? (
        <ul>
          {sessions.map((s) => (
            <li key={`${s.day}-${s.time}`}>
              <span className="sched-day">{s.day}</span>
              <span className="sched-time">{s.time}</span>
              <span className="sched-topic">{s.topic}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted sched-empty">
          Your class times will be shared in your WhatsApp group.
        </p>
      )}

      {sessions.length > 0 && (
        <p className="muted small">Times can shift slightly – the final timetable is pinned in your WhatsApp group.</p>
      )}
    </div>
  );
}
