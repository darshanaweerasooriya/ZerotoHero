import { useState } from 'react';
import type { FormEvent } from 'react';
import { gradeLabel, PROGRAMME_NAMES, whatsappLink } from '../config';
import { lookupRegistration } from '../lib/api';
import { normalizePhone, validateLookup } from '../lib/validate';
import type { AccessItem } from '../types';
import Access from './Access';

interface Props {
  onRegister: () => void;
}

/**
 * "Already registered?" – there are no accounts. The student types their own number and a parent's
 * number (the two they registered with) and gets their timetable and WhatsApp link back.
 */
export default function Lookup({ onRegister }: Props) {
  const [phone, setPhone] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [attempted, setAttempted] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'error' | 'done'>('idle');
  const [items, setItems] = useState<AccessItem[]>([]);
  const [demo, setDemo] = useState(false);

  const errors = validateLookup(phone, parentPhone);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (status === 'sending') return;
    setAttempted(true);
    if (errors.phone || errors.parentPhone) return;

    setStatus('sending');
    const res = await lookupRegistration(normalizePhone(phone)!, normalizePhone(parentPhone)!);
    if (res.ok) {
      setItems(res.items ?? []);
      setDemo(Boolean(res.demo));
      setStatus('done');
    } else {
      setStatus('error');
    }
  }

  return (
    <div className="form">
      <h3 className="lookup-title">Welcome back</h3>
      <p className="muted">
        Enter the two phone numbers you registered with and I’ll show your timetable and WhatsApp group link again.
      </p>

      <form onSubmit={onSubmit} noValidate>
        <div className="fields">
          <div className={`field${attempted && errors.phone ? ' has-error' : ''}`}>
            <label htmlFor="lk-phone">Student’s phone</label>
            <input id="lk-phone" type="tel" inputMode="tel" placeholder="077 123 4567" value={phone}
              onChange={(e) => setPhone(e.target.value)} aria-invalid={attempted && errors.phone ? true : undefined} />
            {attempted && errors.phone && <p className="err">{errors.phone}</p>}
          </div>
          <div className={`field${attempted && errors.parentPhone ? ' has-error' : ''}`}>
            <label htmlFor="lk-parent">Parent’s phone</label>
            <input id="lk-parent" type="tel" inputMode="tel" placeholder="077 123 4567" value={parentPhone}
              onChange={(e) => setParentPhone(e.target.value)} aria-invalid={attempted && errors.parentPhone ? true : undefined} />
            {attempted && errors.parentPhone && <p className="err">{errors.parentPhone}</p>}
          </div>
        </div>

        {status === 'error' && (
          <div className="alert" role="alert">
            <strong>Couldn’t check that.</strong> Please check your internet and try again, or message me on{' '}
            <a href={whatsappLink('Hi sir, I need my WhatsApp group link again.')} target="_blank" rel="noopener noreferrer">WhatsApp</a>.
          </div>
        )}

        <button className="btn btn-gold btn-wide" type="submit" disabled={status === 'sending'}>
          {status === 'sending' ? 'Checking…' : 'Show my timetable'}
        </button>
      </form>

      {status === 'done' && items.length === 0 && (
        <div className="alert" role="status">
          <strong>I couldn’t find a registration with those two numbers.</strong> Check them and try again, or{' '}
          <button className="linkish" type="button" onClick={onRegister}>register now</button>.
        </div>
      )}

      {status === 'done' &&
        items.map((it) => (
          <div className="done lookup-result" key={`${it.programme}-${it.grade}`} role="status">
            <p className="badge">{PROGRAMME_NAMES[it.programme]}</p>
            <h3>{gradeLabel(it.grade)}</h3>
            <Access programme={it.programme} grade={it.grade} link={it.link} />
          </div>
        ))}

      {demo && status === 'done' && <p className="demo">Demo mode: this is sample data.</p>}
    </div>
  );
}
