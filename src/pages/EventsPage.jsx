import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheck,
  faCalendarDays,
  faClock,
  faUsers,
  faLocationDot,
  faPlus,
  faMinus
} from '@fortawesome/free-solid-svg-icons';
import './EventsPage.css';

const presetEventTypes = [
  {
    id: 'private',
    title: 'Private Dinner',
    capacity: '12 – 40 guests',
    detail: 'Set menu served in the garden or terrace after regular hours.'
  },
  {
    id: 'birthday',
    title: 'Birthday or Celebration',
    capacity: '15 – 60 guests',
    detail: 'Reserved section with cake table, lighting and music options.'
  },
  {
    id: 'corporate',
    title: 'Corporate Gathering',
    capacity: '20 – 80 guests',
    detail: 'Projector, seating arrangements and refreshment packages.'
  }
];

const eventSlots = ['Morning — 9:00 AM', 'Afternoon — 1:00 PM', 'Evening — 6:00 PM'];

export default function EventsPage() {
  const [eventType, setEventType] = useState('private');
  const [customType, setCustomType] = useState('');
  const [customTypeAdded, setCustomTypeAdded] = useState(false);
  const [customDetails, setCustomDetails] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [slot, setSlot] = useState(eventSlots[2]);
  const [guestCount, setGuestCount] = useState(20);
  const [organizerName, setOrganizerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [confirmed, setConfirmed] = useState(null);

  const todayIso = new Date().toISOString().slice(0, 10);

  const isCustom = eventType === 'custom';
  const selectedType = isCustom
    ? { title: customType.trim() || 'Custom Event', capacity: 'Custom', detail: customDetails.trim() }
    : presetEventTypes.find((t) => t.id === eventType);

  const adjustGuests = (delta) => {
    setGuestCount((prev) => {
      const next = Math.max(1, Math.min(250, prev + delta));
      return next;
    });
  };

  const addCustomType = () => {
    if (customType.trim().length < 2) {
      setErrorMessage('Enter a name for the custom event.');
      return;
    }
    setErrorMessage('');
    setCustomTypeAdded(true);
    setEventType('custom');
  };

  const submitRequest = (event) => {
    event.preventDefault();

    if (!eventDate || eventDate < todayIso) {
      setErrorMessage('Choose an event date from today onward.');
      return;
    }
    if (isCustom && customType.trim().length < 2) {
      setErrorMessage('Enter a name for the custom event before sending.');
      return;
    }
    if (organizerName.trim().length < 2) {
      setErrorMessage('Enter the organiser name.');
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
    if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 250) {
      setErrorMessage('Enter a guest count between 1 and 250.');
      return;
    }

    const reference = `EV-${Date.now().toString().slice(-6)}`;
    setConfirmed({
      reference,
      typeTitle: selectedType.title,
      isCustom,
      customDetail: isCustom ? customDetails.trim() : '',
      eventDate,
      slot,
      guestCount,
      organizerName: organizerName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      notes: notes.trim()
    });
    setErrorMessage('');
  };

  if (confirmed) {
    return (
      <section className="events">
        <div className="events-inner">
          <div className="events-confirm">
            <p className="events-confirm-mark" aria-hidden="true">
              <FontAwesomeIcon icon={faCheck} />
            </p>
            <h1 className="events-confirm-title">Event Request Received</h1>
            <p className="events-confirm-lead">
              Thank you, {confirmed.organizerName}. Your request reference is{' '}
              <strong>{confirmed.reference}</strong>. The team will call{' '}
              {confirmed.phone} within one business day to confirm availability
              and package details.
            </p>

            <dl className="events-facts">
              <div>
                <dt>Event Type</dt>
                <dd>
                  {confirmed.typeTitle}
                  {confirmed.isCustom && (
                    <span className="events-custom-tag">Custom</span>
                  )}
                </dd>
              </div>
              {confirmed.customDetail && (
                <div>
                  <dt>Custom Details</dt>
                  <dd>{confirmed.customDetail}</dd>
                </div>
              )}
              <div>
                <dt>Date</dt>
                <dd>{confirmed.eventDate}</dd>
              </div>
              <div>
                <dt>Session</dt>
                <dd>{confirmed.slot}</dd>
              </div>
              <div>
                <dt>Guests</dt>
                <dd>{confirmed.guestCount}</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>Botanico Kitchen, Ilulla, Eldoret</dd>
              </div>
              {confirmed.notes && (
                <div>
                  <dt>Notes</dt>
                  <dd>{confirmed.notes}</dd>
                </div>
              )}
            </dl>

            <div className="events-confirm-actions">
              <Link to="/" className="events-secondary">
                Back to home
              </Link>
              <Link to="/menu" className="events-primary">
                View the menu
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="events">
      <div className="events-inner">
        <div className="events-intro">
          <h1 className="events-title">
            Request an <span>Event</span>
          </h1>
          <p className="events-lead">
            Host private dinners, birthdays or team gatherings at Botanico
            Kitchen. Choose a preset event or create a custom one with your own
            name and details, and set any guest count you need.
          </p>
        </div>

        <div className="events-body">
          <form className="events-form" onSubmit={submitRequest} noValidate>
            <div className="events-group">
              <h2 className="events-section-title">Event Type</h2>
              <div className="events-types">
                {presetEventTypes.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`events-type${eventType === item.id ? ' is-active' : ''}`}
                    onClick={() => setEventType(item.id)}
                  >
                    <span className="events-type-title">{item.title}</span>
                    <span className="events-type-cap">{item.capacity}</span>
                    <span className="events-type-detail">{item.detail}</span>
                  </button>
                ))}

                <button
                  type="button"
                  className={`events-type events-type-custom${isCustom ? ' is-active' : ''}`}
                  onClick={() => setEventType('custom')}
                >
                  <span className="events-type-title">
                    <FontAwesomeIcon icon={faPlus} /> Custom Event
                  </span>
                  <span className="events-type-cap">Your idea</span>
                  <span className="events-type-detail">
                    Name your own event and describe it below.
                  </span>
                </button>
              </div>

              {isCustom && (
                <div className="events-custom">
                  <div className="events-field">
                    <label htmlFor="events-custom-name">Custom Event Name</label>
                    <input
                      id="events-custom-name"
                      type="text"
                      value={customType}
                      onChange={(e) => {
                        setCustomType(e.target.value);
                        if (errorMessage) setErrorMessage('');
                      }}
                      placeholder="e.g. Garden Wedding Reception"
                    />
                  </div>
                  <div className="events-field">
                    <label htmlFor="events-custom-details">
                      What should this event include?
                    </label>
                    <textarea
                      id="events-custom-details"
                      rows={3}
                      value={customDetails}
                      onChange={(e) => setCustomDetails(e.target.value)}
                      placeholder="Decor, menu style, ceremony timing, seating setup, anything else."
                    />
                  </div>
                  <button
                    type="button"
                    className="events-custom-add"
                    onClick={addCustomType}
                  >
                    {customTypeAdded ? 'Update custom event' : 'Add custom event'}
                  </button>
                </div>
              )}
            </div>

            <div className="events-group">
              <h2 className="events-section-title">Date &amp; Details</h2>
              <div className="events-grid">
                <div className="events-field">
                  <label htmlFor="events-date">Date</label>
                  <input
                    id="events-date"
                    type="date"
                    min={todayIso}
                    value={eventDate}
                    onChange={(e) => {
                      setEventDate(e.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                  />
                </div>
                <div className="events-field">
                  <label htmlFor="events-guests">Number of Guests</label>
                  <div className="events-stepper">
                    <button
                      type="button"
                      onClick={() => adjustGuests(-1)}
                      aria-label="Fewer guests"
                    >
                      <FontAwesomeIcon icon={faMinus} />
                    </button>
                    <input
                      id="events-guests"
                      type="number"
                      min="1"
                      max="250"
                      value={guestCount}
                      onChange={(e) => {
                        const value = Number(e.target.value);
                        setGuestCount(Number.isNaN(value) ? 1 : value);
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => adjustGuests(1)}
                      aria-label="More guests"
                    >
                      <FontAwesomeIcon icon={faPlus} />
                    </button>
                  </div>
                  <p className="events-field-hint">
                    Enter any number from 1 to 250 — custom guest counts welcome.
                  </p>
                </div>
              </div>

              <div className="events-slots" role="group" aria-label="Preferred session">
                {eventSlots.map((option) => (
                  <button
                    key={option}
                    type="button"
                    className={`events-slot${slot === option ? ' is-active' : ''}`}
                    onClick={() => setSlot(option)}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <div className="events-group">
              <h2 className="events-section-title">Organiser Details</h2>
              <div className="events-grid">
                <div className="events-field">
                  <label htmlFor="events-name">Organiser Name</label>
                  <input
                    id="events-name"
                    type="text"
                    value={organizerName}
                    onChange={(e) => {
                      setOrganizerName(e.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                    placeholder="First and last name"
                  />
                </div>
                <div className="events-field">
                  <label htmlFor="events-phone">Phone Number</label>
                  <input
                    id="events-phone"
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

              <div className="events-field">
                <label htmlFor="events-email">Email (optional)</label>
                <input
                  id="events-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errorMessage) setErrorMessage('');
                  }}
                  placeholder="name@example.com"
                />
              </div>

              <div className="events-field">
                <label htmlFor="events-notes">Additional Notes (optional)</label>
                <textarea
                  id="events-notes"
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Theme, menu preferences, seating, music or timing."
                />
              </div>
            </div>

            {errorMessage && (
              <p className="events-error" role="alert">
                {errorMessage}
              </p>
            )}

            <button type="submit" className="events-primary events-submit">
              Send Request
            </button>
          </form>

          <aside className="events-summary">
            <h2 className="events-section-title">Request Summary</h2>
            <dl className="events-summary-list">
              <div>
                <dt>Event Type</dt>
                <dd>
                  {selectedType.title}
                  {isCustom && <span className="events-custom-tag">Custom</span>}
                </dd>
              </div>
              {isCustom && customDetails.trim() && (
                <div>
                  <dt>Custom Details</dt>
                  <dd>{customDetails.trim()}</dd>
                </div>
              )}
              <div>
                <dt>
                  <FontAwesomeIcon icon={faCalendarDays} />
                  Date
                </dt>
                <dd>{eventDate || 'Not chosen'}</dd>
              </div>
              <div>
                <dt>
                  <FontAwesomeIcon icon={faClock} />
                  Session
                </dt>
                <dd>{slot}</dd>
              </div>
              <div>
                <dt>
                  <FontAwesomeIcon icon={faUsers} />
                  Guests
                </dt>
                <dd>{guestCount}</dd>
              </div>
              <div>
                <dt>
                  <FontAwesomeIcon icon={faLocationDot} />
                  Location
                </dt>
                <dd>Ilulla, Eldoret</dd>
              </div>
            </dl>

            <p className="events-summary-note">
              Sending a request does not confirm the event. The team will check
              availability, share menu options and send a quote before locking
              the date.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
