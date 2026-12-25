import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faArrowRight, faPlus, faMinus } from '@fortawesome/free-solid-svg-icons';
import { useCart } from '../context/CartContext';
import './BookTablePage.css';

const tableTimes = ['12:00', '12:30', '13:00', '13:30', '14:00', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00'];

const tableZones = [
  { id: 'garden', name: 'Garden Terrace', capacity: '2-6 guests', description: 'Open-air timber deck facing the lawn.' },
  { id: 'indoor', name: 'Indoor Lounge', capacity: '2-10 guests', description: 'Quiet dining space inside the main room.' },
  { id: 'chefs', name: "Chef's Counter", capacity: '2-4 guests', description: 'Seats right beside the open kitchen pass.' }
];

export default function BookTablePage() {
  const { cartLines, addToCart, totalItems } = useCart();
  const [step, setStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('18:30');
  const [guests, setGuests] = useState(2);
  const [zone, setZone] = useState('garden');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [confirmedRef, setConfirmedRef] = useState('');

  const today = new Date().toISOString().slice(0, 10);

  const finishStep = (stepId, nextStep) => {
    setCompletedSteps((prev) => (prev.includes(stepId) ? prev : [...prev, stepId]));
    setStep(nextStep);
    setError('');
  };

  const submitStepOne = (event) => {
    event.preventDefault();
    if (!date || date < today) {
      setError('Choose a date from today onward.');
      return;
    }
    if (guests < 1 || guests > 40) {
      setError('Select between 1 and 40 guests.');
      return;
    }
    finishStep(1, 2);
  };

  const submitStepTwo = (event) => {
    event.preventDefault();
    if (fullName.trim().length < 2) {
      setError('Enter the name for the reservation.');
      return;
    }
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 9) {
      setError('Enter a valid phone number.');
      return;
    }
    finishStep(2, 3);
  };

  const confirmBooking = () => {
    const reference = `TB-${Date.now().toString().slice(-6)}`;
    setCompletedSteps((prev) => (prev.includes(2) ? prev : [...prev, 2]));
    setConfirmedRef(reference);
    setStep(4);
  };

  const selectedZone = tableZones.find((z) => z.id === zone);

  return (
    <section className="book">
      <div className="book-inner">
        <div className="book-header">
          <p className="book-eyebrow">Reservations</p>
          <h1 className="book-title">
            Book a <span>Table</span>
          </h1>
          <p className="book-lead">
            Choose a date, pick a spot in the dining room or on the garden
            terrace, and add any dishes ahead of time.
          </p>
        </div>

        <ol className="book-steps">
          <li className={completedSteps.includes(1) ? 'is-done' : step === 1 ? 'is-active' : ''}>
            <span>{completedSteps.includes(1) ? <FontAwesomeIcon icon={faCheck} /> : '1'}</span>
            Date &amp; party
          </li>
          <li className={completedSteps.includes(2) ? 'is-done' : step === 2 ? 'is-active' : ''}>
            <span>{completedSteps.includes(2) ? <FontAwesomeIcon icon={faCheck} /> : '2'}</span>
            Seating zone
          </li>
          <li className={step === 3 ? 'is-active' : ''}>
            <span>3</span>
            Guest details
          </li>
          <li className={step === 4 ? 'is-active' : ''}>
            <span>4</span>
            Confirmation
          </li>
        </ol>

        <div className="book-layout">
          <div className="book-main">
            {step === 1 && (
              <form onSubmit={submitStepOne} className="book-form" noValidate>
                <h2>Date &amp; Party</h2>
                <div className="book-row">
                  <label>
                    Date
                    <input
                      type="date"
                      min={today}
                      value={date}
                      onChange={(e) => {
                        setDate(e.target.value);
                        if (error) setError('');
                      }}
                    />
                  </label>
                  <label>
                    Guests
                    <div className="book-stepper">
                      <button
                        type="button"
                        onClick={() => setGuests((n) => Math.max(1, n - 1))}
                        aria-label="Fewer guests"
                      >
                        <FontAwesomeIcon icon={faMinus} />
                      </button>
                      <span>{guests}</span>
                      <button
                        type="button"
                        onClick={() => setGuests((n) => Math.min(40, n + 1))}
                        aria-label="More guests"
                      >
                        <FontAwesomeIcon icon={faPlus} />
                      </button>
                    </div>
                  </label>
                </div>

                <div className="book-times">
                  <p className="book-label">Time</p>
                  <div className="book-time-grid">
                    {tableTimes.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        className={time === slot ? 'is-active' : ''}
                        onClick={() => setTime(slot)}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>

                {error && <p className="book-error">{error}</p>}
                <button type="submit" className="book-primary">
                  Continue <FontAwesomeIcon icon={faArrowRight} />
                </button>
              </form>
            )}

            {step === 2 && (
              <form onSubmit={submitStepTwo} className="book-form" noValidate>
                <h2>Seating Zone</h2>
                <div className="book-zones">
                  {tableZones.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`book-zone${zone === item.id ? ' is-active' : ''}`}
                      onClick={() => setZone(item.id)}
                    >
                      <span className="book-zone-title">{item.name}</span>
                      <span className="book-zone-cap">{item.capacity}</span>
                      <span className="book-zone-desc">{item.description}</span>
                    </button>
                  ))}
                </div>

                <h2>Guest Details</h2>
                <div className="book-row">
                  <label>
                    Full Name
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="First and last name"
                    />
                  </label>
                  <label>
                    Phone
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="07xx xxx xxx"
                    />
                  </label>
                </div>
                <label>
                  Notes for the kitchen (optional)
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Allergies, high chair, celebration."
                  />
                </label>

                {error && <p className="book-error">{error}</p>}
                <div className="book-actions">
                  <button type="button" className="book-secondary" onClick={() => setStep(1)}>
                    Back
                  </button>
                  <button type="submit" className="book-primary">
                    Review <FontAwesomeIcon icon={faArrowRight} />
                  </button>
                </div>
              </form>
            )}

            {step === 3 && (
              <div className="book-form">
                <h2>Review Reservation</h2>
                <dl className="book-facts">
                  <div>
                    <dt>Date</dt>
                    <dd>{date}</dd>
                  </div>
                  <div>
                    <dt>Time</dt>
                    <dd>{time}</dd>
                  </div>
                  <div>
                    <dt>Guests</dt>
                    <dd>{guests}</dd>
                  </div>
                  <div>
                    <dt>Zone</dt>
                    <dd>{selectedZone?.name}</dd>
                  </div>
                  <div>
                    <dt>Name</dt>
                    <dd>{fullName}</dd>
                  </div>
                  <div>
                    <dt>Phone</dt>
                    <dd>{phone}</dd>
                  </div>
                  {notes && (
                    <div>
                      <dt>Notes</dt>
                      <dd>{notes}</dd>
                    </div>
                  )}
                </dl>
                <div className="book-actions">
                  <button type="button" className="book-secondary" onClick={() => setStep(2)}>
                    Back
                  </button>
                  <button type="button" className="book-primary" onClick={confirmBooking}>
                    Confirm Booking
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="book-form">
                <p className="book-confirm-mark" aria-hidden="true">
                  <FontAwesomeIcon icon={faCheck} />
                </p>
                <h2>Table Booked</h2>
                <p className="book-confirm-lead">
                  Your booking reference is <strong>{confirmedRef}</strong>. We
                  look forward to seeing you at {time} on {date}.
                </p>
                <div className="book-actions">
                  <Link to="/" className="book-secondary">
                    Back to home
                  </Link>
                  <Link to="/menu" className="book-primary">
                    Browse menu
                  </Link>
                </div>
              </div>
            )}
          </div>

          <aside className="book-side">
            <h2>Your Table</h2>
            <dl className="book-side-list">
              <div>
                <dt>Date</dt>
                <dd>{date || 'Not chosen'}</dd>
              </div>
              <div>
                <dt>Time</dt>
                <dd>{time}</dd>
              </div>
              <div>
                <dt>Guests</dt>
                <dd>{guests}</dd>
              </div>
              <div>
                <dt>Zone</dt>
                <dd>{selectedZone?.name}</dd>
              </div>
            </dl>

            <div className="book-side-cart">
              <h3>Pre-order dishes</h3>
              {cartLines.length === 0 ? (
                <p className="book-side-empty">
                  Nothing added yet. You can add dishes now or order at the table.
                </p>
              ) : (
                <ul>
                  {cartLines.map((line) => (
                    <li key={line.id}>
                      <span>{line.quantity} × {line.name}</span>
                      <strong>${(line.priceValue * line.quantity).toFixed(1)}</strong>
                    </li>
                  ))}
                </ul>
              )}
              <Link to="/menu" className="book-side-link">
                Add dishes from the menu{totalItems > 0 ? ` (${totalItems})` : ''}
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
