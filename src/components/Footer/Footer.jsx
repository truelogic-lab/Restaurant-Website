import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPaperPlane } from '@fortawesome/free-solid-svg-icons';
import './Footer.css';

export default function Footer() {
  return (
    <footer id="contact" className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="footer-logo-mark">B</span>
          <span className="footer-logo-text">Botanico Kitchen</span>
        </div>

        <div className="footer-col">
          <h3>Opening Hours</h3>
          <p>Mon-Fri: 09.00 AM-06.00 PM</p>
          <p>Saturday: 09.00 AM-04.00 PM</p>
          <p>Sunday: Closed</p>
        </div>

        <div className="footer-col">
          <h3>Contact us</h3>
          <p>Ilulla, Eldoret, Kenya</p>
          <p>+254 136 726 609</p>
          <p>hello@botanico.co.ke</p>
        </div>

        <div className="footer-col">
          <h3>Subscribe Us</h3>
          <form className="footer-subscribe" onSubmit={(e) => e.preventDefault()}>
            <input type="email" placeholder="Email address" aria-label="Email address" />
            <button type="submit" aria-label="Subscribe">
              <FontAwesomeIcon icon={faPaperPlane} />
            </button>
          </form>
        </div>
      </div>
    </footer>
  );
}
