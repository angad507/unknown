import { useEffect, useState } from 'react';

const STORAGE = {
  count: 'tns.waitlist.count.v1',
  emails: 'tns.waitlist.emails.v1',
};

function getBaseline() {
  const configured = Number(import.meta.env.VITE_WAITLIST_BASELINE);
  return Number.isFinite(configured) && configured >= 0 ? Math.floor(configured) : 1284;
}

function readSessionCount(baseline) {
  try {
    const stored = Number(sessionStorage.getItem(STORAGE.count));
    return Number.isSafeInteger(stored) && stored >= baseline ? stored : baseline;
  } catch {
    return baseline;
  }
}

function readSubmittedEmails() {
  try {
    const value = JSON.parse(sessionStorage.getItem(STORAGE.emails) || '[]');
    return new Set(Array.isArray(value) ? value.filter((email) => typeof email === 'string') : []);
  } catch {
    return new Set();
  }
}

function formatCount(value) {
  return String(value).padStart(6, '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function Header() {
  return (
    <header className="masthead" id="top">
      <a className="wordmark" href="#top" aria-label="The Nothing Society, top of page">
        THE NOTHING SOCIETY
      </a>
      <span className="masthead-date">EST. 2026</span>
    </header>
  );
}

function Eyebrow({ children, index }) {
  return (
    <p className="eyebrow">
      {index && <span className="eyebrow-index">{index}</span>}
      <span className="eyebrow-rule" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

function WaitlistCounter({ count }) {
  return (
    <aside className="counter" aria-live="polite" aria-atomic="true">
      <div className="counter-topline">
        <span className="counter-label">CURRENTLY AWAITING</span>
        <span className="counter-reference">LOCAL REGISTER / 01</span>
      </div>
      <div className="counter-number-wrap">
        <span className="counter-prefix">N°</span>
        <span className="counter-number" key={count}>{formatCount(count)}</span>
      </div>
      <p className="counter-note">A local demonstration value. Not a verified global registration count.</p>
    </aside>
  );
}

function Waitlist({ count, onAccepted, hasSubmittedInSession }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError('An email address is required.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (hasSubmittedInSession(normalizedEmail)) {
      setError('This address has already been acknowledged in this session.');
      return;
    }

    setError('');
    onAccepted(normalizedEmail);
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <section className="request-panel confirmation" aria-labelledby="confirmation-title">
        <Eyebrow index="01">Your interest has been acknowledged.</Eyebrow>
        <h2 id="confirmation-title" className="confirmation-title">YOU ARE NOW<br />ON THE LIST.</h2>
        <p className="confirmation-line">An acknowledgement is not an invitation.</p>
        <p className="confirmation-line confirmation-line--last">Until then, remain unimportant.</p>
        <p className="confirmation-afterthought">Whether this leads anywhere remains to be seen.</p>
        <button className="text-button" type="button" onClick={() => setSubmitted(false)}>
          RETURN TO NOTHING <span aria-hidden="true">↗</span>
        </button>
        <WaitlistCounter count={count} />
      </section>
    );
  }

  return (
    <section className="request-panel" id="request" aria-labelledby="request-title">
      <Eyebrow index="01">PRIVATE CORRESPONDENCE</Eyebrow>
      <div className="request-content">
        <div className="request-copy">
          <h2 id="request-title">Request your<br /><em>place.</em></h2>
          <p>Leave your email. We will decide what happens next.</p>
        </div>
        <form className="waitlist-form" onSubmit={handleSubmit} noValidate>
          <label className="visually-hidden" htmlFor="email-address">Your email address</label>
          <div className={`input-row${error ? ' input-row--error' : ''}`}>
            <input
              id="email-address"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="Your email address"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (error) setError('');
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'email-error' : undefined}
            />
            <button className="submit-button" type="submit" aria-label="Request access">
              <span>REQUEST ACCESS</span><span className="submit-arrow" aria-hidden="true">↗</span>
            </button>
          </div>
          <p className="form-footnote">No promises. No correspondence unless considered necessary.</p>
          {error && <p className="form-error" id="email-error" role="alert">{error}</p>}
        </form>
      </div>
      <WaitlistCounter count={count} />
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <a className="footer-brand" href="#top">THE NOTHING SOCIETY</a>
      <span className="footer-disclosure">There is nothing further to disclose.</span>
      <span className="footer-date">EST. 2026</span>
      <span className="footer-copyright">© 2026 THE NOTHING SOCIETY</span>
    </footer>
  );
}

export default function App() {
  const baseline = getBaseline();
  const [count, setCount] = useState(() => readSessionCount(baseline));
  const [acceptedEmails, setAcceptedEmails] = useState(() => readSubmittedEmails());

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE.count, String(count));
    } catch {
      // The in-memory count remains usable when browser storage is unavailable.
    }
  }, [count]);

  function hasSubmittedInSession(email) {
    return acceptedEmails.has(email);
  }

  function acceptEmail(email) {
    const nextEmails = new Set(acceptedEmails);
    nextEmails.add(email);
    setAcceptedEmails(nextEmails);
    setCount((current) => current + 1);
    try {
      sessionStorage.setItem(STORAGE.emails, JSON.stringify([...nextEmails]));
    } catch {
      // Duplicate checking remains active for this mounted page.
    }
  }

  return (
    <div className="site-shell" id="top">
      <Header />
      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-topline">
            <Eyebrow>AN INVITATION-ONLY INSTITUTION</Eyebrow>
            <span className="hero-index">INDEPENDENTLY CONCEIVED<br />INTENTIONALLY UNDEFINED</span>
          </div>
          <div className="hero-grid">
            <div className="hero-heading-wrap">
              <h1 id="hero-title">Some things<br />are not meant<br />for <em>everyone.</em></h1>
              <p className="hero-tagline">A society for those who have nothing to prove.</p>
            </div>
            <div className="hero-aside">
              <span className="aside-mark" aria-hidden="true">N<span>.</span></span>
              <div className="hero-description">
                <p>We are building something unnecessary, deliberately exclusive and entirely our own.</p>
                <p>Admission is limited.<br />Curiosity is welcome.</p>
              </div>
              <a className="hero-link" href="#request">REQUEST CONSIDERATION <span aria-hidden="true">↓</span></a>
            </div>
          </div>
          <div className="hero-bottomline" aria-hidden="true">
            <span>THE NOTHING SOCIETY</span><span>VOL. 00 / A PRELIMINARY NOTICE</span>
          </div>
        </section>
        <Waitlist count={count} onAccepted={acceptEmail} hasSubmittedInSession={hasSubmittedInSession} />
      </main>
      <Footer />
    </div>
  );
}
