import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPhone,
  faEnvelope,
  faLocationDot,
  faPaperPlane,
  faCheck
} from '@fortawesome/free-solid-svg-icons';
import {
  faWhatsapp,
  faTelegram,
  faFacebookF,
  faInstagram,
  faTiktok
} from '@fortawesome/free-brands-svg-icons';
import './ContactPage.css';

const PHONE_DISPLAY = '+254 136 726 609';
const PHONE_TEL = '+254136726609';
const WHATSAPP_URL = 'https://wa.me/254136726609?text=Hello%20Botanico%20Kitchen';
const TELEGRAM_URL = 'https://t.me/botanico';
const FACEBOOK_URL = 'https://facebook.com/botanico';
const INSTAGRAM_URL = 'https://instagram.com/botanico';
const TIKTOK_URL = 'https://tiktok.com/@botanico';

const socialLinks = [
  { label: 'WhatsApp', icon: faWhatsapp, href: WHATSAPP_URL, accent: 'whatsapp' },
  { label: 'Telegram', icon: faTelegram, href: TELEGRAM_URL, accent: 'telegram' },
  { label: 'Facebook', icon: faFacebookF, href: FACEBOOK_URL, accent: 'facebook' },
  { label: 'Instagram', icon: faInstagram, href: INSTAGRAM_URL, accent: 'instagram' },
  { label: 'TikTok', icon: faTiktok, href: TIKTOK_URL, accent: 'tiktok' }
];

export default function ContactPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const submitMessage = (event) => {
    event.preventDefault();
    if (fullName.trim().length < 2) {
      setError('Enter your name.');
      return;
    }
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    if (subject.trim().length < 2) {
      setError('Enter a subject for your message.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Your message should be at least a few words long.');
      return;
    }
    setError('');
    setSent(true);
    setFullName('');
    setEmail('');
    setSubject('');
    setMessage('');
  };

  return (
    <section className="contact">
      <div className="contact-inner">
        <div className="contact-intro">
          <h1 className="contact-title">
            Get In <span>Touch</span>
          </h1>
          <p className="contact-lead">
            Questions about the menu, booking a table, hosting an event or
            ordering ahead? Call, message on WhatsApp, or send the form below.
          </p>
        </div>

        <div className="contact-layout">
          <aside className="contact-info">
            <h2 className="contact-info-title">Contact Information</h2>
            <p className="contact-info-lead">
              Reach the kitchen directly during service hours or use the social
              channels below.
            </p>

            <ul className="contact-list">
              <li>
                <span className="contact-icon-wrap">
                  <FontAwesomeIcon icon={faPhone} />
                </span>
                <div>
                  <span className="contact-label">Phone / WhatsApp</span>
                  <a href={`tel:${PHONE_TEL}`} className="contact-value">
                    {PHONE_DISPLAY}
                  </a>
                </div>
              </li>
              <li>
                <span className="contact-icon-wrap">
                  <FontAwesomeIcon icon={faEnvelope} />
                </span>
                <div>
                  <span className="contact-label">Email</span>
                  <a href="mailto:hello@botanico.co.ke" className="contact-value">
                    hello@botanico.co.ke
                  </a>
                </div>
              </li>
              <li>
                <span className="contact-icon-wrap">
                  <FontAwesomeIcon icon={faLocationDot} />
                </span>
                <div>
                  <span className="contact-label">Location</span>
                  <span className="contact-value">Ilulla, Eldoret, Kenya</span>
                </div>
              </li>
            </ul>

            <div className="contact-actions">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-action contact-action-whatsapp"
              >
                <FontAwesomeIcon icon={faWhatsapp} />
                Chat on WhatsApp
              </a>
              <a href={`tel:${PHONE_TEL}`} className="contact-action contact-action-call">
                <FontAwesomeIcon icon={faPhone} />
                Call Now
              </a>
            </div>

            <dl className="contact-hours">
              <div>
                <dt>Opening hours</dt>
                <dd>Daily, 11:00 AM – 8:00 PM</dd>
              </div>
              <div>
                <dt>Kitchen closes</dt>
                <dd>7:30 PM</dd>
              </div>
            </dl>
          </aside>

          <div className="contact-main">
            {sent ? (
              <div className="contact-sent" role="status">
                <p className="contact-sent-mark" aria-hidden="true">
                  <FontAwesomeIcon icon={faCheck} />
                </p>
                <h2 className="contact-sent-title">Message sent</h2>
                <p className="contact-sent-lead">
                  Thank you for reaching out. The team will reply to your email
                  within one business day.
                </p>
                <button
                  type="button"
                  className="contact-submit"
                  onClick={() => setSent(false)}
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form className="contact-form" onSubmit={submitMessage} noValidate>
                <div className="contact-row">
                  <div className="contact-field">
                    <label htmlFor="contact-name">Your Name</label>
                    <input
                      id="contact-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="First and last name"
                      autoComplete="name"
                    />
                  </div>
                  <div className="contact-field">
                    <label htmlFor="contact-email">Your Email</label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="name@example.com"
                      autoComplete="email"
                    />
                  </div>
                </div>

                <div className="contact-field">
                  <label htmlFor="contact-subject">Subject</label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => {
                      setSubject(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Reservation, menu question, event..."
                  />
                </div>

                <div className="contact-field">
                  <label htmlFor="contact-message">Message</label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Tell us what you need and when."
                  />
                </div>

                {error && (
                  <p className="contact-error" role="alert">
                    {error}
                  </p>
                )}

                <button type="submit" className="contact-submit">
                  <FontAwesomeIcon icon={faPaperPlane} />
                  Send Message
                </button>
              </form>
            )}

            <div className="contact-social-block">
              <h3 className="contact-social-title">Follow Botanico</h3>
              <p className="contact-social-lead">
                Menu drops, garden updates and event announcements across our
                channels.
              </p>
              <ul className="contact-social-list">
                {socialLinks.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`contact-social-link contact-social-${item.accent}`}
                      aria-label={item.label}
                    >
                      <FontAwesomeIcon icon={item.icon} />
                      <span>{item.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
