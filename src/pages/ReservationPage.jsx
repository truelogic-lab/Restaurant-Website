import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faCalendarDays, faUsers, faClock } from '@fortawesome/free-solid-svg-icons';
import { apiPost } from '../lib/api';
import './ReservationPage.css';

const timeSlots = [
  { label: '11:30 AM', value: '11:30' },
  { label: '12:30 PM', value: '12:30' },
  { label: '1:30 PM', value: '13:30' },
  { label: '3:00 PM', value: '15:00' },
  { label: '5:00 PM', value: '17:00' },
  { label: '6:30 PM', value: '18:30' }
];

const seatingAreas = [
  { id: 'Indoor Dining', title: 'Indoor Dining', detail: 'Comfortable tables inside the main dining room.' },
  { id: 'Garden Terrace', title: 'Garden Terrace', detail: 'Shaded outdoor tables overlooking the lawn.' },
  { id: 'Window Booth', title: 'Window Booth', detail: 'Quiet corner seating best for two to four guests.' }
];

export default function ReservationPage() {
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [reserveDate, setReserveDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(timeSlots[1].value);
  const [partySize, setPartySize] = useState('2');
  const [seating, setSeating] = useState('Indoor Dining');
  const [notes, setNotes] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [confirmed, setConfirmed] = useState(null);
  const [busy, setBusy] = useState(false);

  const todayIso = new Date().toISOString().slice(0, 10);

  const submitReservation = async (event) => {
    event.preventDefault();
    if (guestName.trim().length < 2) return setErrorMessage('Enter the name for the reservation.');
    if (phone.replace(/\D/g, '').length < 9) return setErrorMessage('Enter a valid phone number.');
    if (email.trim() && !email.includes('@')) return setErrorMessage('Enter a valid email or leave it blank.');
    if (!reserveDate || reserveDate < todayIso) return setErrorMessage('Choose a date from today onward.');

    setErrorMessage('');
    setBusy(true);
    try {
      const data = await apiPost('/api/reservations', {
        guestName: guestName.trim(),
        guestPhone: phone.trim(),
        guestEmail: email.trim() || undefined,
        reservationDate: reserveDate,
        reservationTime: timeSlot,
        partySize: Number(partySize),
        zone: seating,
        notes: notes.trim() || undefined
      });
      setConfirmed({
        reference: data.reservation.reference,
        guestName: guestName.trim(),
        phone: phone.trim(),
        reserveDate,
        timeLabel: timeSlots.find((t) => t.value === timeSlot)?.label || timeSlot,
        partySize,
        area: seating,
        notes: notes.trim()
      });
    } catch (err) {
      setErrorMessage(err.message || 'Could not create reservation');
    } finally {
      setBusy(false);
    }
  };

  if (confirmed) {
    return (
      <section className="reserve">
        <div className="reserve-inner">
          <div className="reserve-confirm">
            <p className="reserve-confirm-mark" aria-hidden="true"><FontAwesomeIcon icon={faCheck} /></p>
            <h1 className="reserve-confirm-title">Table Reserved</h1>
            <p className="reserve-confirm-lead">
              Thank you, {confirmed.guestName}. Your booking reference is <strong>{confirmed.reference}</strong>.
              We will call {confirmed.phone} to confirm your table on the day.
            </p>
            <dl className="reserve-facts">
              <div><dt>Guests</dt><dd>{confirmed.partySize} people</dd></div>
              <div><dt>Date</dt><dd>{confirmed.reserveDate}</dd></div>
              <div><dt>Time</dt><dd>{confirmed.timeLabel}</dd></div>
              <div><dt>Seating</dt><dd>{confirmed.area}</dd></div>
              <div><dt>Location</dt><dd>Botanico Kitchen, Ilulla, Eldoret</dd></div>
              {confirmed.notes && <div><dt>Note</dt><dd>{confirmed.notes}</dd></div>}
            </dl>
            <div className="reserve-confirm-actions">
              <Link to="/menu" className="reserve-secondary">View the menu</Link>
              <Link to="/" className="reserve-primary">Back to home</Link>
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
          <h1 className="reserve-title">Reserve a <span>Table</span></h1>
          <p className="reserve-lead">
            Tables are available daily. Send your preferred date and time and we will hold your spot.
          </p>
        </div>

        <div className="reserve-body">
          <form className="reserve-form" onSubmit={submitReservation} noValidate>
            <div className="reserve-group">
              <h2 className="reserve-section-title">Guest Details</h2>
              <div className="reserve-grid">
                <div className="reserve-field">
                  <label htmlFor="reserve-name">Full Name</label>
                  <input id="reserve-name" type="text" value={guestName}
                    onChange={(e) => { setGuestName(e.target.value); if (errorMessage) setErrorMessage(''); }}
                    placeholder="First and last name" autoComplete="name" />
                </div>
                <div className="reserve-field">
                  <label htmlFor="reserve-phone">Phone Number</label>
                  <div className="reserve-phone">
                    <span className="reserve-phone-prefix">+254</span>
                    <input id="reserve-phone" type="tel" value={phone}
                      onChange={(e) => { setPhone(e.target.value); if (errorMessage) setErrorMessage(''); }}
                      placeholder="7xx xxx xxx" autoComplete="tel" />
                  </div>
                </div>
              </div>
              <div className="reserve-field">
                <label htmlFor="reserve-email">Email Address (optional)</label>
                <input id="reserve-email" type="email" value={email}
                  onChange={(e) => { setEmail(e.target.value); if (errorMessage) setErrorMessage(''); }}
                  placeholder="name@example.com" autoComplete="email" />
              </div>
            </div>

            <div className="reserve-group">
              <h2 className="reserve-section-title">Date &amp; Time</h2>
              <div className="reserve-grid">
                <div className="reserve-field">
                  <label htmlFor="reserve-date">Date</label>
                  <input id="reserve-date" type="date" min={todayIso} value={reserveDate}
                    onChange={(e) => { setReserveDate(e.target.value); if (errorMessage) setErrorMessage(''); }} />
                </div>
                <div className="reserve-field">
                  <label htmlFor="reserve-guests">Number of Guests</label>
                  <input id="reserve-guests" type="number" min="1" max="40" value={partySize}
                    onChange={(e) => setPartySize(e.target.value)} />
                </div>
              </div>
              <div className="reserve-slots" role="group" aria-label="Preferred time">
                {timeSlots.map((slot) => (
                  <button key={slot.value} type="button"
                    className={`reserve-slot${timeSlot === slot.value ? ' is-active' : ''}`}
                    onClick={() => setTimeSlot(slot.value)}>
                    {slot.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="reserve-group">
              <h2 className="reserve-section-title">Seating Preference</h2>
              <div className="reserve-areas">
                {seatingAreas.map((area) => (
                  <button key={area.id} type="button"
                    className={`reserve-area${seating === area.id ? ' is-active' : ''}`}
                    onClick={() => setSeating(area.id)}>
                    <span className="reserve-area-title">{area.title}</span>
                    <span className="reserve-area-detail">{area.detail}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="reserve-field">
              <label htmlFor="reserve-notes">Notes (optional)</label>
              <textarea id="reserve-notes" rows={3} value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Birthday, dietary needs, stroller access or anything else." />
            </div>

            {errorMessage && <p className="reserve-error" role="alert">{errorMessage}</p>}

            <button type="submit" className="reserve-primary reserve-submit" disabled={busy}>
              {busy ? 'Sending…' : 'Confirm Reservation'}
            </button>
          </form>

          <aside className="reserve-summary">
            <h2 className="reserve-section-title">Your Booking</h2>
            <dl className="reserve-summary-list">
              <div><dt><FontAwesomeIcon icon={faUsers} /> Guests</dt><dd>{partySize || '—'}</dd></div>
              <div><dt><FontAwesomeIcon icon={faCalendarDays} /> Date</dt><dd>{reserveDate || 'Not chosen'}</dd></div>
              <div><dt><FontAwesomeIcon icon={faClock} /> Time</dt><dd>{timeSlots.find((t) => t.value === timeSlot)?.label}</dd></div>
              <div><dt>Seating</dt><dd>{seating}</dd></div>
            </dl>
            <p className="reserve-summary-note">
              Free to reserve. Tables are held for 20 minutes past the booked time.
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
