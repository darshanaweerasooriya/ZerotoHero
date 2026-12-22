import { useMemo, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { GRADES_BY_PROGRAMME, gradeLabel, whatsappLink } from '../config';
import { submitRegistration } from '../lib/api';
import { saveRegistration } from '../lib/storage';
import { normalizePhone, validate } from '../lib/validate';
import type { FormValues, Programme, RegisterResult } from '../types';
import Success from './Success';

const EMPTY: FormValues = {
  grade: '',
  name: '',
  city: '',
  phone: '',
  parentPhone: '',
  email: '',
  school: '',
  website: '',
};

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  optional?: boolean;
  wide?: boolean;
  children: ReactNode;
}

function Field({ id, label, error, optional, wide, children }: FieldProps) {
  return (
    <div className={`field${error ? ' has-error' : ''}${wide ? ' wide' : ''}`}>
      <label htmlFor={id}>
        {label}
        {optional && <span className="opt">optional</span>}
      </label>
      {children}
      {error && (
        <p className="err" id={`${id}-err`}>
          {error}
        </p>
      )}
    </div>
  );
}

interface Props {
  programme: Programme;
}

export default function RegisterForm({ programme }: Props) {
  const [values, setValues] = useState<FormValues>(EMPTY);
  const [touched, setTouched] = useState<Partial<Record<keyof FormValues, boolean>>>({});
  const [attempted, setAttempted] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'error' | 'done'>('idle');
  const [result, setResult] = useState<RegisterResult | null>(null);

  const grades = GRADES_BY_PROGRAMME[programme];
  const errors = useMemo(() => validate(values, grades), [values, grades]);

  const show = (k: keyof FormValues) => (attempted || touched[k] ? errors[k] : undefined);
  const set =
    (k: keyof FormValues) =>
    (e: { target: { value: string } }) =>
      setValues((v) => ({ ...v, [k]: e.target.value }));
  const blur = (k: keyof FormValues) => () => setTouched((t) => ({ ...t, [k]: true }));
  const inv = (k: keyof FormValues) => (show(k) ? true : undefined);
  const desc = (k: keyof FormValues) => (show(k) ? `${k}-err` : undefined);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (status === 'sending') return;
    setAttempted(true);

    if (Object.keys(errors).length > 0) {
      setTimeout(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(), 0);
      return;
    }

    setStatus('sending');
    const params = new URLSearchParams(window.location.search);
    const res = await submitRegistration({
      programme,
      grade: Number(values.grade),
      name: values.name.trim().replace(/\s+/g, ' '),
      city: values.city.trim(),
      phone: normalizePhone(values.phone) ?? values.phone,
      parentPhone: normalizePhone(values.parentPhone) ?? values.parentPhone,
      email: values.email.trim(),
      school: values.school.trim(),
      source: (params.get('ref') ?? '').slice(0, 40),
      website: values.website,
    });

    if (res.ok) {
      setResult(res);
      setStatus('done');
      saveRegistration({ name: values.name.trim(), grade: res.grade ?? Number(values.grade), link: res.link ?? null, programme });
      document.getElementById('register')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      setStatus('error');
    }
  }

  function another() {
    setValues(EMPTY);
    setTouched({});
    setAttempted(false);
    setResult(null);
    setStatus('idle');
  }

  if (status === 'done' && result) {
    return (
      <Success result={result} name={values.name} grade={result.grade ?? Number(values.grade)} programme={programme} onAnother={another} />
    );
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <div className="fields">
        <Field id="name" label="Student’s full name" wide error={show('name')}>
          <input id="name" value={values.name} onChange={set('name')} onBlur={blur('name')} autoComplete="name"
            aria-invalid={inv('name')} aria-describedby={desc('name')} />
        </Field>

        <Field id="grade" label={programme === 'al' ? 'A/L examination year' : 'Grade'} error={show('grade')}>
          <select id="grade" value={values.grade} onChange={set('grade')} onBlur={blur('grade')}
            aria-invalid={inv('grade')} aria-describedby={desc('grade')}>
            <option value="">{programme === 'al' ? 'Choose your exam year' : 'Choose your grade'}</option>
            {grades.map((g) => (
              <option key={g} value={g}>{gradeLabel(g)}</option>
            ))}
          </select>
        </Field>

        <Field id="school" label="School" error={show('school')}>
          <input id="school" value={values.school} onChange={set('school')} onBlur={blur('school')}
            aria-invalid={inv('school')} aria-describedby={desc('school')} />
        </Field>

        <Field id="city" label="City / town" error={show('city')}>
          <input id="city" value={values.city} onChange={set('city')} onBlur={blur('city')} autoComplete="address-level2"
            aria-invalid={inv('city')} aria-describedby={desc('city')} />
        </Field>

        <Field id="email" label="Email" optional error={show('email')}>
          <input id="email" type="email" inputMode="email" value={values.email} onChange={set('email')} onBlur={blur('email')}
            autoComplete="email" aria-invalid={inv('email')} aria-describedby={desc('email')} />
        </Field>

        <Field id="phone" label="Student’s phone (WhatsApp if possible)" error={show('phone')}>
          <input id="phone" type="tel" inputMode="tel" placeholder="077 123 4567" value={values.phone}
            onChange={set('phone')} onBlur={blur('phone')} autoComplete="tel"
            aria-invalid={inv('phone')} aria-describedby={desc('phone')} />
        </Field>

        <Field id="parentPhone" label="Parent’s phone number" error={show('parentPhone')}>
          <input id="parentPhone" type="tel" inputMode="tel" placeholder="077 123 4567" value={values.parentPhone}
            onChange={set('parentPhone')} onBlur={blur('parentPhone')}
            aria-invalid={inv('parentPhone')} aria-describedby={desc('parentPhone')} />
        </Field>
      </div>

      {/* honeypot: hidden from people, bots tend to fill it */}
      <div className="hp" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={set('website')} />
      </div>

      {status === 'error' && (
        <div className="alert" role="alert">
          <strong>Couldn’t send that.</strong> Please check your internet and try again. If it keeps failing, message me on{' '}
          <a href={whatsappLink(`Hi sir, I couldn't register on the website. Name: ${values.name}, ${programme === 'al' ? 'A/L year' : 'Grade'}: ${values.grade}`)}
             target="_blank" rel="noopener noreferrer">WhatsApp</a>.
        </div>
      )}

      <button className="btn btn-gold btn-wide" type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : 'Complete registration'}
      </button>
      <p className="fine">
        By registering you agree that I may contact you and your parent by call or WhatsApp about the classes. Your details
        are only used for that.
      </p>
    </form>
  );
}
