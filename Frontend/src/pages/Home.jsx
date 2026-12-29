
import Header from "../components/Header";
import Footer from "../components/Footer";
import { Check, ShieldCheck, Sparkles, Crown, PhoneCall, FileText, Images, Mail, Heart, User, MessageCircle } from "lucide-react";

function Home() {
  return (
    <>
      <Header />

      <section className="hero">
        <div className="hero-content">
          <h1>
            Find Your <span>Perfect Partner</span>
          </h1>

          <p>
            Your beautiful love story starts here.
            Discover meaningful connections with TwoHearts.
          </p>

          <a href="/register" className="primary-btn">
            Find Your Match
          </a>
        </div>
      </section>

      <section className="intro">
        <h2>Welcome to TwoHearts</h2>
        <p>
          A trusted platform to discover your life partner
          and build a beautiful future together.
        </p>
      </section>

      <section className="assisted-supreme" aria-labelledby="assisted-supreme-title">
        <div className="assisted-supreme-heading">
          <span className="assisted-kicker"><Sparkles size={15} /> PERSONAL MATCHMAKING</span>
          <h2 id="assisted-supreme-title">Assisted Supreme</h2>
          <p>A personalised matchmaking journey, created for TwoHearts members.</p>
          <strong className="assisted-exclusive">Explore the tools and support available on TwoHearts</strong>
        </div>

        <div className="assisted-benefits">
          {[
            "Create a personal profile with the details that matter to you.",
            "Browse member profiles and explore matches by city, profession and age.",
            "Save profiles you like by sending an interest.",
            "Use profile details to learn about a potential match.",
            "Start a conversation with a match through TwoHearts messages.",
            "Choose from Bronze, Gold and Platinum membership plans.",
            "Update your profile as your preferences and journey grow.",
            "Keep your conversations organized with archive and chat controls.",
          ].map((benefit) => (
            <div className="assisted-benefit" key={benefit}><span><Check size={15} /></span><p>{benefit}</p></div>
          ))}
        </div>

        <div className="assisted-guarantee">
          <div className="assisted-guarantee-icon"><Heart size={34} fill="currentColor" /></div>
          <div>
            <h3><ShieldCheck size={20} /> Your TwoHearts journey</h3>
            <p>Build your profile, discover compatible members and start a conversation when you find someone you would like to know.</p>
          </div>
        </div>

        <div className="assisted-package-cta">
          <h3>Choose a membership to get started</h3>
          <a href="/register" className="primary-btn">Get Started <span aria-hidden="true">→</span></a>
        </div>
      </section>

      <section className="home-refund-banner" aria-labelledby="refund-heading">
        <div className="refund-seal"><Heart size={82} fill="currentColor" /></div>
        <h2 id="refund-heading">Start your TwoHearts story</h2>
        <div className="refund-assurances">
          <div><span><User size={35} /></span><p>Create your<br />profile</p></div>
          <div><span><Heart size={35} /></span><p>Explore<br />matches</p></div>
          <div><span><MessageCircle size={35} /></span><p>Start a<br />conversation</p></div>
        </div>
        <a className="refund-package-button" href="/membership-plans">View Membership Packages</a>
      </section>

      <section className="home-paid-benefits" aria-labelledby="paid-benefits-heading">
        <div className="paid-crown"><Crown size={74} strokeWidth={1.4} /></div>
        <h2 id="paid-benefits-heading">Why paid membership?</h2>
        <div className="paid-benefit-list">
          <div><span><PhoneCall size={32} /></span><p>Talk to matches<br />directly</p></div>
          <div><span><FileText size={32} /></span><p>Get complete<br />profile details</p></div>
          <div><span><Images size={32} /></span><p>Enhanced<br />profile visibility</p></div>
          <div><span><Mail size={32} /></span><p>Get more<br />responses</p></div>
        </div>
        <a className="paid-package-button" href="/membership-plans">Choose Our Best Selling Package</a>
      </section>

      <Footer />
    </>
  );
}

export default Home;
