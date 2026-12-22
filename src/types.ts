export type Programme = 'al' | 'ol';

/** What the form holds while the student is typing (everything is a string). */
export interface FormValues {
  grade: string;
  name: string;
  city: string;
  phone: string;
  parentPhone: string;
  email: string;
  school: string;
  /** honeypot – real people never see or fill this */
  website: string;
}

export type FormErrors = Partial<Record<keyof FormValues, string>>;

/** What we send to the Google Apps Script. */
export interface Payload {
  programme: Programme;
  grade: number;
  name: string;
  city: string;
  phone: string;
  parentPhone: string;
  email: string;
  school: string;
  source: string;
  website: string;
}

export interface RegisterResult {
  ok: boolean;
  link?: string | null;
  /** for duplicates: the year/grade already on record */
  grade?: number;
  duplicate?: boolean;
  demo?: boolean;
  error?: string;
}

/** One registration found by the "Already registered?" lookup. */
export interface AccessItem {
  programme: Programme;
  grade: number;
  link: string | null;
}

export interface LookupResult {
  ok: boolean;
  items?: AccessItem[];
  demo?: boolean;
  error?: string;
}
