import { config, whatsappLink } from '../config';

export default function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <div>
          <p className="kicker">Questions? Contact via WhatsApp or call</p>
          <a className="phone" href={`tel:${config.phoneDisplay}`}>{config.phoneDisplay}</a>
        </div>
        <a className="btn btn-wa" href={whatsappLink('Hi sir, I have a question about the ICT classes.')} target="_blank" rel="noopener noreferrer">
          Message on WhatsApp
        </a>
      </div>
      <p className="wrap copy">© {new Date().getFullYear()} Darshana Weerasooriya</p>
    </footer>
  );
}
