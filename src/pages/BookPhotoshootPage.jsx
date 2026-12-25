import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheck,
  faCamera,
  faCalendarDays,
  faClock,
  faUsers
} from '@fortawesome/free-solid-svg-icons';
import './BookPhotoshootPage.css';

const sessions = [
  {
    id: 'portrait',
    title: 'Garden Portrait Session',
    duration: '1 hour',
    rate: 4500,
    detail: 'One photographer, one location on the grounds, 20 edited images.'
  },
  {
    id: 'family',
    title: 'Family & Group Shoot',
    duration: '90 minutes',
    rate: 6500,
    detail: 'Up to 10 guests, two garden locations, 40 edited images.'
  },
  {
    id: 'commercial',
    title: 'Commercial / Brand Shoot',
    duration: '2 hours',
    rate: 12000,
    detail: 'For menus, social campaigns or editorial features, includes lighting.'
  }
];

const shootTimes = ['08:00 AM', '09:30 AM', '11:00 AM', '03:00 PM', '04:30 PM'];
const locations = ['Canopy Walk', 'Pond & Fern Terrace', 'Seasonal Flower Beds'];

export default function BookPhotoshootPage() {
  const [sessionType, setSessionType] = useState('portrait');
  const [shootDate, setShootDate] = useState('');
  const [shootTime, setShootTime] = useState(shootTimes[2]);
  const [location, setLocation] = useState(locations[0]);
  const [leadName, setLeadName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [headcount, setHeadcount] = useState('2');
  const [notes, setNotes] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [confirmed, setConfirmed] = useState(null);

  const todayIso = new Date().toISOString().slice(0, 10);
  const selectedSession = sessions.find((s) => s.id === sessionType);

  const submitBooking = (event) => {
    event.preventDefault();

    if (!shootDate || shootDate < todayIso) {
      setErrorMessage('Choose a shoot date from today onward.');
      return;
    }
    if (leadName.trim().length < 2) {
      setErrorMessage('Enter the name of the lead contact.');
      return;
    }
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 9) {
      setErrorMessage('Enter a valid phone number.');
      return;
    }
    if (email.trim() && !email.includes('@')) {
      setErrorMessage('Enter a valid email or leave it blank.');
      return;
    }
    const count = Number(headcount);
    if (!Number.isInteger(count) || count < 1 || count > 30) {
      setErrorMessage('Enter a group size between 1 and 30.');
      return;
    }

    const reference = `PS-${Date.now().toString().slice(-6)}`;
    setConfirmed({
      reference,
      sessionTitle: selectedSession.title,
      duration: selectedSession.duration,
      rate: selectedSession.rate,
      shootDate,
      shootTime,
      location,
      leadName: leadName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      headcount: count,
      notes: notes.trim()
    });
    setErrorMessage('');
  };

  if (confirmed) {
    return (
      <section className="shoot">
        <div className="shoot-inner">
          <div className="shoot-confirm">
            <p className="shoot-confirm-mark" aria-hidden="true">
              <FontAwesomeIcon icon={faCheck} />
            </p>
            <h1 className="shoot-confirm-title">Photoshoot Requested</h1>
            <p className="shoot-confirm-lead">
              Thank you, {confirmed.leadName}. Your request reference is{' '}
              <strong>{confirmed.reference}</strong>. We will contact you at{' '}
              {confirmed.phone} to confirm the schedule and deposit details.
            </p>

            <dl className="shoot-facts">
              <div>
                <dt>Session</dt>
                <dd>{confirmed.sessionTitle}</dd>
              </div>
              <div>
                <dt>Duration</dt>
                <dd>{confirmed.duration}</dd>
              </div>
              <div>
                <dt>Date</dt>
                <dd>{confirmed.shootDate}</dd>
              </div>
              <div>
                <dt>Time</dt>
                <dd>{confirmed.shootTime}</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>{confirmed.location}</dd>
              </div>
              <div>
                <dt>Guests</dt>
                <dd>{confirmed.headcount}</dd>
              </div>
              <div>
                <dt>Rate</dt>
                <dd>KES {confirmed.rate.toLocaleString('en-KE')}</dd>
              </div>
              {confirmed.notes && (
                <div>
                  <dt>Notes</dt>
                  <dd>{confirmed.notes}</dd>
                </div>
              )}
            </dl>

            <div className="shoot-confirm-actions">
              <Link to="/" className="shoot-secondary">
                Back to home
              </Link>
              <Link to="/contact" className="shoot-primary">
                Contact the team
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="shoot">
      <div className="shoot-inner">
        <div className="shoot-intro">
          <h1 className="shoot-title">
            Book a <span>Photoshoot</span>
          </h1>
          <p className="shoot-lead">
            The garden grounds are available for portrait, family and brand
            shoots outside peak service hours. Choose a session and share your
            preferred date.
          </p>
        </div>

        <div className="shoot-body">
          <form className="shoot-form" onSubmit={submitBooking} noValidate>
            <div className="shoot-group">
              <h2 className="shoot-section-title">Session Type</h2>
              <div className="shoot-sessions">
                {sessions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`shoot-session${sessionType === item.id ? ' is-active' : ''}`}
                    onClick={() => setSessionType(item.id)}
                  >
                    <span className="shoot-session-title">{item.title}</span>
                    <span className="shoot-session-meta">
                      {item.duration} · KES {item.rate.toLocaleString('en-KE')}
                    </span>
                    <span className="shoot-session-detail">{item.detail}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="shoot-group">
              <h2 className="shoot-section-title">Schedule &amp; Location</h2>
              <div className="shoot-grid">
                <div className="shoot-field">
                  <label htmlFor="shoot-date">Date</label>
                  <input
                    id="shoot-date"
                    type="date"
                    min={todayIso}
                    value={shootDate}
                    onChange={(e) => {
                      setShootDate(e.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                  />
                </div>
                <div className="shoot-field">
                  <label htmlFor="shoot-headcount">People in shoot</label>
                  <input
                    id="shoot-headcount"
                    type="number"
                    min="1"
                    max="30"
                    value={headcount}
                    onChange={(e) => setHeadcount(e.target.value)}
                  />
                </div>
              </div>

              <div className="shoot-slots" role="group" aria-label="Preferred time">
                {shootTimes.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className={`shoot-slot${shootTime === slot ? ' is-active' : ''}`}
                    onClick={() => setShootTime(slot)}
                  >
                    {slot}
                  </button>
                ))}
              </div>

              <div className="shoot-locations" role="group" aria-label="Location on grounds">
                {locations.map((spot) => (
                  <button
                    key={spot}
                    type="button"
                    className={`shoot-location${location === spot ? ' is-active' : ''}`}
                    onClick={() => setLocation(spot)}
                  >
                    {spot}
                  </button>
                ))}
              </div>
            </div>

            <div className="shoot-group">
              <h2 className="shoot-section-title">Contact Details</h2>
              <div className="shoot-grid">
                <div className="shoot-field">
                  <label htmlFor="shoot-name">Lead Name</label>
                  <input
                    id="shoot-name"
                    type="text"
                    value={leadName}
                    onChange={(e) => {
                      setLeadName(e.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                    placeholder="First and last name"
                  />
                </div>
                <div className="shoot-field">
                  <label htmlFor="shoot-phone">Phone Number</label>
                  <input
                    id="shoot-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                    placeholder="07xx xxx xxx"
                  />
                </div>
              </div>

              <div className="shoot-field">
                <label htmlFor="shoot-email">Email (optional)</label>
                <input
                  id="shoot-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errorMessage) setErrorMessage('');
                  }}
                  placeholder="name@example.com"
                />
              </div>

              <div className="shoot-field">
                <label htmlFor="shoot-notes">Notes (optional)</label>
                <textarea
                  id="shoot-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Shot list, mood, equipment needs or anything else."
                />
              </div>
            </div>

            {errorMessage && (
              <p className="shoot-error" role="alert">
                {errorMessage}
              </p>
            )}

            <button type="submit" className="shoot-primary shoot-submit">
              Request Photoshoot
            </button>
          </form>

          <aside className="shoot-summary">
            <h2 className="shoot-section-title">Your Booking</h2>
            <dl className="shoot-summary-list">
              <div>
                <dt>
                  <FontAwesomeIcon icon={faCamera} />
                  Session
                </dt>
                <dd>{selectedSession.title}</dd>
              </div>
              <div>
                <dt>
                  <FontAwesomeIcon icon={faCalendarDays} />
                  Date
                </dt>
                <dd>{shootDate || 'Not chosen'}</dd>
              </div>
              <div>
                <dt>
                  <FontAwesomeIcon icon={faClock} />
                  Time
                </dt>
                <dd>{shootTime}</dd>
              </div>
              <div>
                <dt>
                  <FontAwesomeIcon icon={faUsers} />
                  People
                </dt>
                <dd>{headcount || '—'}</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>{location}</dd>
              </div>
              <div>
                <dt>Rate</dt>
                <dd>KES {selectedSession.rate.toLocaleString('en-KE')}</dd>
              </div>
            </dl>

            <p className="shoot-summary-note">
              Bookings are confirmed by phone. Deposit is 50% on confirmation.
              Commercial shoots require a brief call before approval.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
