import { useState } from 'react';
import { gradeLabel } from '../config';
import type { Programme } from '../types';
import Schedule from './Schedule';

interface Props {
  programme: Programme;
  grade: number;
  link: string | null;
}

/** Timetable for the student's grade + the button to join that grade's WhatsApp group. */
export default function Access({ grade, link }: Props) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked – the main button still works */
    }
  }

  return (
    <div className="access">
      <Schedule grade={grade} />

      {link ? (
        <div className="access-actions">
          <a className="btn btn-wa" href={link} target="_blank" rel="noopener noreferrer">
            Join the {gradeLabel(grade)} WhatsApp group
          </a>
          <button className="btn btn-line" type="button" onClick={copy}>
            {copied ? 'Link copied' : 'Copy group link'}
          </button>
        </div>
      ) : (
        <p>I’ll send you your grade’s WhatsApp group link shortly.</p>
      )}
    </div>
  );
}
