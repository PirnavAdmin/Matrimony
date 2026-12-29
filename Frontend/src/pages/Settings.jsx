import { Link } from "react-router-dom";
import { ArrowLeft, Heart, Info, ShieldCheck, Users, CreditCard, Phone } from "lucide-react";

function Settings() {
  return (
    <main className="website-settings-page">
      <Link className="website-settings-back" to="/dashboard"><ArrowLeft size={16} /> Back to dashboard</Link>
      <header className="website-settings-heading">
        <span><Info size={22} /></span>
        <div><h1>Settings & Website Information</h1><p>Learn about TwoHearts and the services available to you.</p></div>
      </header>

      <section className="website-info-card">
        <div className="website-info-brand"><Heart size={26} fill="currentColor" /><h2>TwoHearts</h2></div>
        <p className="website-info-description">TwoHearts helps people discover compatible life partners and build meaningful relationships.</p>
        <div className="website-info-grid">
          <article><Users size={20} /><div><h3>Find your match</h3><p>Explore profiles, view detailed information, and express interest in people you would like to know.</p></div></article>
          <article><ShieldCheck size={20} /><div><h3>Profile and account</h3><p>Keep your profile information current and review the privacy details you choose to share.</p></div></article>
          <article><CreditCard size={20} /><div><h3>Membership</h3><p>Review Bronze, Gold, and Platinum membership options from the dashboard.</p><Link to="/membership-plans">View membership plans →</Link></div></article>
          <article><Phone size={20} /><div><h3>Payment queries</h3><p>Call <a href="tel:+917825863042">7825863042</a> for payment related queries.</p></div></article>
        </div>
      </section>
    </main>
  );
}

export default Settings;
