import { useCallback, useEffect, useState } from 'react';
import Access from './components/Access';
import Benefits from './components/Benefits';
import Footer from './components/Footer';
import Header from './components/Header';
import Hero from './components/Hero';
import Lookup from './components/Lookup';
import Programmes from './components/Programmes';
import Seminars from './components/Seminars';
import RegisterForm from './components/RegisterForm';
import Teacher from './components/Teacher';
import { gradeLabel } from './config';
import { clearRegistration, loadRegistration } from './lib/storage';
import type { SavedRegistration } from './lib/storage';
import { useReveal } from './lib/useReveal';
import type { Programme } from './types';

type Mode = 'register' | 'find';

// Keeps the address in step with the open form, so header links keep working.
const remember = (hash: string) => window.history.replaceState(null, '', window.location.search + hash);

function fromHash(): { programme?: Programme; mode?: Mode } {
  const h = window.location.hash;
  if (h === '#al') return { programme: 'al', mode: 'register' };
  // old seminar / classes links now open the O/L form
  if (h === '#ol' || h === '#seminar' || h === '#classes') return { programme: 'ol', mode: 'register' };
  if (h === '#find') return { mode: 'find' };
  return {};
}

export default function App() {
  const initial = fromHash();
  const [programme, setProgramme] = useState<Programme>(initial.programme ?? 'al');
  const [mode, setMode] = useState<Mode>(initial.mode ?? 'register');
  const [earlier, setEarlier] = useState<SavedRegistration | null>(null);

  useReveal();

  const goToForm = useCallback(() => {
    document.getElementById('register')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const choose = useCallback(
    (p: Programme) => {
      setProgramme(p);
      setMode('register');
      remember(`#${p}`);
      goToForm();
    },
    [goToForm],
  );

  // /#al and /#ol open that form; /#find opens "Already registered?"
  useEffect(() => {
    const apply = () => {
      const h = fromHash();
      if (h.programme) setProgramme(h.programme);
      if (h.mode) {
        setMode(h.mode);
        setTimeout(goToForm, 150);
      }
    };
    apply();
    window.addEventListener('hashchange', apply);
    return () => window.removeEventListener('hashchange', apply);
  }, [goToForm]);

  useEffect(() => setEarlier(loadRegistration()), []);

  return (
    <>
      <Header />
      <main>
        <Hero onChoose={choose} />
        <Programmes onChoose={choose} />
        <Teacher />
        <Benefits />
        <Seminars />

        <section className="section reg" id="register">
          <div className="wrap reg-in">
            <div className="reg-side" data-reveal>
              <p className="kicker">Register</p>
              <h2>Reserve your place</h2>
              <p className="lead small-lead">
                Fill in the form. Your class times and WhatsApp group link appear straight away.
              </p>
              <ol className="steps">
                <li><span>1</span>Fill in the form</li>
                <li><span>2</span>See your timetable and group link</li>
                <li><span>3</span>Join the live online sessions</li>
              </ol>
            </div>

            <div className="reg-main" id="find" data-reveal>
              <div className="tabs" role="tablist" aria-label="Register or sign back in">
                <button className="tab" role="tab" type="button" aria-selected={mode === 'register' && programme === 'al'} onClick={() => choose('al')}>
                  A/L Registration
                </button>
                <button className="tab" role="tab" type="button" aria-selected={mode === 'register' && programme === 'ol'} onClick={() => choose('ol')}>
                  O/L Registration
                </button>
                <button className="tab" role="tab" type="button" aria-selected={mode === 'find'} onClick={() => { setMode('find'); remember('#find'); }}>
                  Already Registered
                </button>
              </div>

              {mode === 'find' ? (
                <Lookup onRegister={() => setMode('register')} />
              ) : (
                <>
                  {earlier && (
                    <div className="earlier">
                      <p>
                        <strong>Welcome back, {earlier.name.split(' ')[0]}.</strong> You registered from this phone
                        ({gradeLabel(earlier.grade)}). Here is your timetable and group link.
                      </p>
                      <Access programme={earlier.programme ?? 'ol'} grade={earlier.grade} link={earlier.link} />
                      <button
                        className="linkish"
                        type="button"
                        onClick={() => {
                          clearRegistration();
                          setEarlier(null);
                        }}
                      >
                        Register someone else
                      </button>
                    </div>
                  )}
                  <RegisterForm key={programme} programme={programme} />
                </>
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
