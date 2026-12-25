import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheck,
  faCalendarDays,
  faUsers,
  faClock
} from '@fortawesome/free-solid-svg-icons';
import './ReservationPage.css';

const timeSlots = [
  '11:30 AM',
  '12:30 PM',
  '1:30 PM',
  '3:00 PM',
  '5:00 PM',
  '6:30 PM'
];

const seatingAreas = [
  {
    id: 'indoor',
    title: 'Indoor Dining',
    detail: 'Comfortable tables inside the main dining room.'
  },
  {
    id: 'terrace',
    title: 'Garden Terrace',
    detail: 'Shaded outdoor tables overlooking the lawn.'
  },
  {
    id: 'window',
    title: 'Window Booth',
    detail: 'Quiet corner seating best for two to four guests.'
  }
];

export default function ReservationPage() {
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [reserveDate, setReserveDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(timeSlots[1]);
  const [partySize, setPartySize] = useState('2');
  const [seating, setSeating] = useState('indoor');
  const [notes, setNotes] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [confirmed, setConfirmed] = useState(null);

  const todayIso = new Date().toISOString().slice(0, 10);

  const submitReservation = (event) => {
    event.preventDefault();

    if (guestName.trim().length < 2) {
      setErrorMessage('Enter the name for the reservation.');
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
    if (!reserveDate || reserveDate < todayIso) {
      setErrorMessage('Choose a date from today onward.');
      return;
    }

    const reference = `TB-${Date.now().toString().slice(-6)}`;
    const chosenArea = seatingAreas.find((area) => area.id === seating);
    setConfirmed({
      reference,
      guestName: guestName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      reserveDate,
      timeSlot,
      partySize,
      area: chosenArea ? chosenArea.title : seating,
      notes: notes.trim()
    });
    setErrorMessage('');
  };

  if (confirmed) {
    return (
      <section className="reserve">
        <div className="reserve-inner">
          <div className="reserve-confirm">
            <p className="reserve-confirm-mark" aria-hidden="true">
              <FontAwesomeIcon icon={faCheck} />
            </p>
            <h1 className="reserve-confirm-title">Table Reserved</h1>
            <p className="reserve-confirm-lead">
              Thank you, {confirmed.guestName}. Your booking reference is{' '}
              <strong>{confirmed.reference}</strong>. We will call{' '}
              {confirmed.phone} to confirm your table on the day.
            </p>

            <dl className="reserve-facts">
              <div>
                <dt>Guests</dt>
                <dd>{confirmed.partySize} people</dd>
              </div>
              <div>
                <dt>Date</dt>
                <dd>{confirmed.reserveDate}</dd>
              </div>
              <div>
                <dt>Time</dt>
                <dd>{confirmed.timeSlot}</dd>
              </div>
              <div>
                <dt>Seating</dt>
                <dd>{confirmed.area}</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>Botanico Kitchen, Ilulla, Eldoret</dd>
              </div>
              {confirmed.notes && (
                <div>
                  <dt>Note</dt>
                  <dd>{confirmed.notes}</dd>
                </div>
              )}
            </dl>

            <div className="reserve-confirm-actions">
              <Link to="/menu" className="reserve-secondary">
                View the menu
              </Link>
              <Link to="/" className="reserve-primary">
                Back to home
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="reserve">
      <div className="reserve-inner">
        <div className="reserve-intro">
          <h1 className="reserve-title">
            Reserve a <span>Table</span>
          </h1>
          <p className="reserve-lead">
            Tables are available daily from 11:00 AM to 8:00 PM. Send your
            preferred date and time and we will hold your spot.
          </p>
        </div>

        <div className="reserve-body">
          <form className="reserve-form" onSubmit={submitReservation} noValidate>
            <div className="reserve-group">
              <h2 className="reserve-section-title">Guest Details</h2>
              <div className="reserve-grid">
                <div className="reserve-field">
                  <label htmlFor="reserve-name">Full Name</label>
                  <input
                    id="reserve-name"
                    type="text"
                    value={guestName}
                    onChange={(event) => {
                      setGuestName(event.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                    placeholder="First and last name"
                    autoComplete="name"
                  />
                </div>
                <div className="reserve-field">
                  <label htmlFor="reserve-phone">Phone Number</label>
                  <div className="reserve-phone">
                    <span className="reserve-phone-prefix">+254</span>
                    <input
                      id="reserve-phone"
                      type="tel"
                      value={phone}
                      onChange={(event) => {
                        setPhone(event.target.value);
                        if (errorMessage) setErrorMessage('');
                      }}
                      placeholder="7xx xxx xxx"
                      autoComplete="tel"
                    />
                  </div>
                </div>
              </div>

              <div className="reserve-field">
                <label htmlFor="reserve-email">Email Address (optional)</label>
                <input
                  id="reserve-email"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (errorMessage) setErrorMessage('');
                  }}
                  placeholder="name@example.com"
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="reserve-group">
              <h2 className="reserve-section-title">Date &amp; Time</h2>
              <div className="reserve-grid">
                <div className="reserve-field">
                  <label htmlFor="reserve-date">Date</label>
                  <input
                    id="reserve-date"
                    type="date"
                    min={todayIso}
                    value={reserveDate}
                    onChange={(event) => {
                      setReserveDate(event.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                  />
                </div>
                <div className="reserve-field">
                  <label htmlFor="reserve-guests">Number of Guests</label>
                  <input
                    id="reserve-guests"
                    type="number"
                    min="1"
                    max="40"
                    value={partySize}
                    onChange={(event) => setPartySize(event.target.value)}
                  />
                </div>
              </div>

              <div className="reserve-slots" role="group" aria-label="Preferred time">
                {timeSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className={`reserve-slot${timeSlot === slot ? ' is-active' : ''}`}
                    onClick={() => setTimeSlot(slot)}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div className="reserve-group">
              <h2 className="reserve-section-title">Seating Preference</h2>
              <div className="reserve-areas">
                {seatingAreas.map((area) => (
                  <button
                    key={area.id}
                    type="button"
                    className={`reserve-area${seating === area.id ? ' is-active' : ''}`}
                    onClick={() => setSeating(area.id)}
                  >
                    <span className="reserve-area-title">{area.title}</span>
                    <span className="reserve-area-detail">{area.detail}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="reserve-field">
              <label htmlFor="reserve-notes">Notes (optional)</label>
              <textarea
                id="reserve-notes"
                rows={3}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Birthday, dietary needs, stroller access or anything else."
              />
            </div>

            {errorMessage && (
              <p className="reserve-error" role="alert">
                {errorMessage}
              </p>
            )}

            <button type="submit" className="reserve-primary reserve-submit">
              Confirm Reservation
            </button>
          </form>

          <aside className="reserve-summary">
            <h2 className="reserve-section-title">Your Booking</h2>
            <dl className="reserve-summary-list">
              <div>
                <dt>
                  <FontAwesomeIcon icon={faUsers} />
                  Guests
                </dt>
                <dd>{partySize || '—'}</dd>
              </div>
              <div>
                <dt>
                  <FontAwesomeIcon icon={faCalendarDays} />
                  Date
                </dt>
                <dd>{reserveDate || 'Not chosen'}</dd>
              </div>
              <div>
                <dt>
                  <FontAwesomeIcon icon={faClock} />
                  Time
                </dt>
                <dd>{timeSlot}</dd>
              </div>
              <div>
                <dt>Seating</dt>
                <dd>
                  {seatingAreas.find((area) => area.id === seating)?.title}
                </dd>
              </div>
            </dl>

            <p className="reserve-summary-note">
              Free to reserve. Tables are held for 20 minutes past the booked
              time.
            </p>

            <div className="reserve-summary-hours">
              <h3>Opening hours</h3>
              <p>Mon-Fri: 09:00 AM - 06:00 PM</p>
              <p>Saturday: 09:00 AM - 04:00 PM</p>
              <p>Sunday: Closed</p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
