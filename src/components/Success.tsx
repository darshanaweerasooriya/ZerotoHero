import { gradeLabel, PROGRAMME_NAMES } from '../config';
import type { Programme, RegisterResult } from '../types';
import Access from './Access';

interface Props {
  result: RegisterResult;
  name: string;
  grade: number;
  programme: Programme;
  onAnother: () => void;
}

export default function Success({ result, name, grade, programme, onAnother }: Props) {
  const first = name.trim().split(/\s+/)[0];

  return (
    <div className="done" role="status">
      <p className="badge">{result.duplicate ? 'Already registered' : 'Registered'}</p>
      <h3>{result.duplicate ? `Welcome back, ${first}.` : `Thank you, ${first}.`}</h3>
      <p className="muted">
        {PROGRAMME_NAMES[programme]} · {gradeLabel(grade)}
      </p>

      <Access programme={programme} grade={grade} link={result.link ?? null} />

      {result.demo && <p className="demo">Demo mode: nothing was saved. Set VITE_SCRIPT_URL to go live.</p>}
      <p className="fine">Screenshot this page or bookmark the site – you can come back any time using “Already registered?”.</p>
      <button className="linkish" type="button" onClick={onAnother}>
        Register another student
      </button>
    </div>
  );
}
