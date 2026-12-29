import { useState } from "react";
import "../../style/membership.css";

const plans = [
  { id: "free-trial", name: "Free Trial", price: 0, duration: "14 days" },
  {
    id: "bronze",
    name: "Bronze",
    price: 499,
    duration: "30 days",
  },
  {
    id: "gold",
    name: "Gold",
    price: 1499,
    duration: "90 days",
  },
  {
    id: "platinum",
    name: "Platinum",
    price: 2999,
    duration: "180 days",
  },
];

function MembershipPlanSelector({ value, onChange }) {
  const [selected, setSelected] = useState(value || "bronze");

  const handleChange = (plan) => {
    setSelected(plan.id);
    onChange(plan.id);
  };

  return (
    <div className="registration-membership">
      <h3>Choose Your Membership</h3>
      <p>Select a package to get started with TwoHearts.</p>

      <div className="registration-plan-grid">
        {plans.map((plan) => (
          <button
            type="button"
            key={plan.id}
            className={`registration-plan ${
              selected === plan.id ? "active-registration-plan" : ""
            }`}
            onClick={() => handleChange(plan)}
          >
            <strong>{plan.name}</strong>
            <span>₹{plan.price.toLocaleString("en-IN")}</span>
            <small>{plan.duration}</small>
            {selected === plan.id && <small>Selected</small>}
          </button>
        ))}
      </div>
    </div>
  );
}

export default MembershipPlanSelector;
