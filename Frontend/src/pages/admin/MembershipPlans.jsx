import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Check,
  Crown,
  ShieldCheck,
  Gem,
  ArrowRight,
  Smartphone,
  CreditCard,
  Clock3,
  X,
} from "lucide-react";
import "../../style/membership.css";

const plans = [
  {
    id: "free-trial", name: "Free Trial", price: 0, duration: "14 days",
    icon: Clock3,
    description: "Try TwoHearts and start making meaningful connections.",
    features: ["Send 3 interests", "View 10 profiles daily", "Basic profile visibility", "Free access for 14 days"],
  },
  {
    id: "bronze",
    name: "Bronze",
    price: 499,
    duration: "30 days",
    icon: ShieldCheck,
    description: "A good start to find your life partner.",
    features: [
      "Send 10 interests",
      "View 20 profiles daily",
      "Basic profile visibility",
      "Standard customer support",
    ],
  },
  {
    id: "gold",
    name: "Gold",
    price: 1499,
    duration: "90 days",
    icon: Crown,
    description: "More opportunities to connect with matches.",
    features: [
      "Send 50 interests",
      "View 100 profiles daily",
      "Access contact details",
      "Higher profile visibility",
      "Priority customer support",
    ],
    popular: true,
  },
  {
    id: "platinum",
    name: "Platinum",
    price: 2999,
    duration: "180 days",
    icon: Gem,
    description: "The premium experience for serious searching.",
    features: [
      "Unlimited interests",
      "Unlimited profile views",
      "Access contact details",
      "Top profile visibility",
      "Priority customer support",
    ],
  },
];

const paymentMethods = [
  { id: "upi", name: "UPI", detail: "Pay using any UPI app", icon: Smartphone },
  { id: "debit-card", name: "Debit Card", detail: "Use your bank debit card", icon: CreditCard },
  { id: "credit-card", name: "Credit Card", detail: "Use your bank credit card", icon: CreditCard },
  { id: "amazon-pay-later", name: "Amazon Pay Later", detail: "Choose Amazon Pay Later", icon: Clock3 },
];

function MembershipPlans() {
  const navigate = useNavigate();

  const getSavedPlan = () => {
    try {
      const saved = JSON.parse(localStorage.getItem("twoheartsUserPlan"));
      return saved?.plan || "bronze";
    } catch {
      return "bronze";
    }
  };

  const [selectedPlan, setSelectedPlan] = useState(getSavedPlan);
  const [pendingPlan, setPendingPlan] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [paymentDetails, setPaymentDetails] = useState({ upiId: "", cardName: "", cardNumber: "", expiry: "", cvv: "", amazonMobile: "" });
  const [showConfirmation, setShowConfirmation] = useState(false);

  const handleSelectPlan = (plan) => {
    let existingMembership = null;
    try {
      const saved = JSON.parse(localStorage.getItem("twoheartsUserPlan") || "null");
      const user = JSON.parse(localStorage.getItem("twoheartsUser") || "{}");
      const priorPlan = saved?.plan || user.membershipPlan;
      const priorPrice = Number(saved?.price) || plans.find((item) => item.id === priorPlan)?.price;
      if (priorPlan && Number.isFinite(priorPrice)) existingMembership = { ...saved, plan: priorPlan, price: priorPrice };
    } catch {
      existingMembership = null;
    }
    const creditApplied = existingMembership
      ? Math.min(Number(existingMembership.price), plan.price)
      : 0;
    setPendingPlan({ ...plan, creditApplied, amountDue: Math.max(plan.price - creditApplied, 0) });
    setPaymentMethod("");
    setPaymentDetails({ upiId: "", cardName: "", cardNumber: "", expiry: "", cvv: "", amazonMobile: "" });
    setShowConfirmation(false);
  };

  const updatePaymentDetails = (event) => {
    setPaymentDetails((previous) => ({ ...previous, [event.target.name]: event.target.value }));
    setShowConfirmation(false);
  };

  const cardNumberDigits = paymentDetails.cardNumber.replace(/\D/g, "");
  const upiDetailsComplete = paymentMethod !== "upi" || /^[\w.-]{2,}@[\w.-]{2,}$/.test(paymentDetails.upiId.trim());
  const cardDetailsComplete = !["debit-card", "credit-card"].includes(paymentMethod) || (
    paymentDetails.cardName.trim().length > 1 && cardNumberDigits.length >= 12 &&
    /^(0[1-9]|1[0-2])\/\d{2}$/.test(paymentDetails.expiry) && /^\d{3,4}$/.test(paymentDetails.cvv)
  );
  const amazonDetailsComplete = paymentMethod !== "amazon-pay-later" || /^\d{10}$/.test(paymentDetails.amazonMobile);
  const canContinue = pendingPlan?.amountDue === 0 || (Boolean(paymentMethod) && upiDetailsComplete && cardDetailsComplete && amazonDetailsComplete);

  const confirmPlan = () => {
    const membership = {
      plan: pendingPlan.id,
      planName: pendingPlan.name,
      price: pendingPlan.price,
      duration: pendingPlan.duration,
      amountDue: pendingPlan.amountDue,
      creditApplied: pendingPlan.creditApplied,
      paymentMethod: pendingPlan.id === "free-trial" ? "free trial" : pendingPlan.amountDue === 0 ? "covered by existing membership" : paymentMethod,
      selectedAt: new Date().toISOString(),
      ...(pendingPlan.id === "free-trial" ? { trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString() } : {}),
      paymentStatus: pendingPlan.id === "free-trial" ? "active" : pendingPlan.amountDue === 0 ? "paid" : "pending",
    };

    localStorage.setItem("twoheartsUserPlan", JSON.stringify(membership));
    setSelectedPlan(pendingPlan.id);
    setPendingPlan(null);
    setPaymentMethod("");
    setShowConfirmation(false);
  };

  return (
    <div className="membership-page">
      <div className="membership-heading">
        <span className="membership-tag">TWOHEARTS MEMBERSHIP</span>
        <h1>Choose the right plan for your journey</h1>
        <p>
          Select a membership that gives you the right tools to connect with
          compatible profiles.
        </p>
      </div>

      <div className="membership-grid">
        {plans.map((plan) => {
          const Icon = plan.icon;
          const isSelected = selectedPlan === plan.id;

          return (
            <div
              className={`membership-card ${plan.id} ${
                plan.popular ? "popular-plan" : ""
              }`}
              key={plan.id}
            >
              {plan.popular && (
                <span className="popular-label">MOST POPULAR</span>
              )}

              <div className="membership-icon">
                <Icon size={28} />
              </div>

              <h2>{plan.name}</h2>
              <p className="membership-description">{plan.description}</p>

              <div className="membership-price">
                <span>₹{plan.price.toLocaleString("en-IN")}</span>
                <small>/ {plan.duration}</small>
              </div>

              <div className="membership-divider" />

              <h4>What you get</h4>

              <ul>
                {plan.features.map((feature) => (
                  <li key={feature}>
                    <Check size={17} />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                className={`membership-button ${
                  isSelected ? "selected-button" : ""
                }`}
                onClick={() => handleSelectPlan(plan)}
              >
                {isSelected ? "Selected Plan" : "Choose This Plan"}
                <ArrowRight size={17} />
              </button>
            </div>
          );
        })}
      </div>

      <div className="membership-note">
        <ShieldCheck size={22} />
        <p>
          You can review and change your selected membership at any time.
          Payment is not collected yet; online payment will be connected in
          the payment integration step.
        </p>
      </div>

      <button
        className="membership-back-button"
        onClick={() => navigate("/dashboard")}
      >
        Back to Dashboard
      </button>

      {pendingPlan && (
        <div className="membership-modal-backdrop" onClick={() => setPendingPlan(null)}>
          <section className="membership-payment-modal" role="dialog" aria-modal="true" aria-labelledby="payment-modal-title" onClick={(event) => event.stopPropagation()}>
            <button className="membership-modal-close" type="button" aria-label="Close" onClick={() => setPendingPlan(null)}><X size={20} /></button>
            <span className="membership-tag">PACKAGE CHECKOUT</span>
            <h2 id="payment-modal-title">{pendingPlan.id === "free-trial" ? "Start your free trial" : "Select a payment method"}</h2>
            <div className="membership-cost-summary">
              <p>{pendingPlan.name} package <span>₹{pendingPlan.price.toLocaleString("en-IN")}</span></p>
              {pendingPlan.creditApplied > 0 && <p>Previously paid amount credited <span>− ₹{pendingPlan.creditApplied.toLocaleString("en-IN")}</span></p>}
              <p className="membership-amount-due">Amount due <strong>₹{pendingPlan.amountDue.toLocaleString("en-IN")}</strong></p>
            </div>

            {pendingPlan.amountDue > 0 && <div className="membership-payment-options">
              {paymentMethods.map(({ id, name, detail, icon: Icon }) => (
                <button type="button" key={id} className={`membership-payment-option ${paymentMethod === id ? "active" : ""}`} onClick={() => { setPaymentMethod(id); setShowConfirmation(false); }}>
                  <Icon size={21} />
                  <span><strong>{name}</strong><small>{detail}</small></span>
                  <span className="membership-payment-radio" aria-hidden="true" />
                </button>
              ))}
            </div>}

            {pendingPlan.amountDue > 0 && paymentMethod === "upi" && (
              <label className="membership-detail-field">UPI ID<input name="upiId" type="text" placeholder="name@bank" autoComplete="off" value={paymentDetails.upiId} onChange={updatePaymentDetails} /></label>
            )}
            {pendingPlan.amountDue > 0 && ["debit-card", "credit-card"].includes(paymentMethod) && (
              <div className="membership-card-fields">
                <label className="membership-detail-field">Name on card<input name="cardName" type="text" autoComplete="cc-name" value={paymentDetails.cardName} onChange={updatePaymentDetails} /></label>
                <label className="membership-detail-field">Card number<input name="cardNumber" type="text" inputMode="numeric" autoComplete="cc-number" maxLength={19} placeholder="1234 5678 9012 3456" value={paymentDetails.cardNumber} onChange={updatePaymentDetails} /></label>
                <div className="membership-card-fields-row">
                  <label className="membership-detail-field">Expiry (MM/YY)<input name="expiry" type="text" inputMode="numeric" autoComplete="cc-exp" maxLength={5} placeholder="MM/YY" value={paymentDetails.expiry} onChange={updatePaymentDetails} /></label>
                  <label className="membership-detail-field">CVV<input name="cvv" type="password" inputMode="numeric" autoComplete="cc-csc" maxLength={4} value={paymentDetails.cvv} onChange={updatePaymentDetails} /></label>
                </div>
              </div>
            )}
            {pendingPlan.amountDue > 0 && paymentMethod === "amazon-pay-later" && (
              <label className="membership-detail-field">Amazon Pay Later registered mobile number<input name="amazonMobile" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} placeholder="10-digit mobile number" value={paymentDetails.amazonMobile} onChange={updatePaymentDetails} /></label>
            )}

            {showConfirmation ? (
              <div className="membership-confirm-box" role="group" aria-label="Confirm package selection">
                <p>{pendingPlan.id === "free-trial" ? "Start your free 14-day trial now?" : pendingPlan.amountDue === 0 ? `Confirm ${pendingPlan.name}? Your existing paid membership covers this package; no additional payment is due.` : `Confirm ${pendingPlan.name} using ${paymentMethods.find((method) => method.id === paymentMethod)?.name} for ${pendingPlan.amountDue}?`}</p>
                <div><button type="button" className="membership-confirm-yes" onClick={confirmPlan}>Yes, confirm</button><button type="button" className="membership-confirm-no" onClick={() => setPendingPlan(null)}>Cancel</button></div>
              </div>
            ) : (
              <button type="button" className="membership-continue-button" disabled={!canContinue} onClick={() => setShowConfirmation(true)}>Continue <ArrowRight size={17} /></button>
            )}
            <small className="membership-payment-note">This demo does not process payments. Payment details are not saved.</small>
          </section>
        </div>
      )}
    </div>
  );
}

export default MembershipPlans;
