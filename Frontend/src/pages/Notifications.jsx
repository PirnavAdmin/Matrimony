import { Link } from "react-router-dom";
import { Bell, Heart, UserRound } from "lucide-react";

const matchNames = ["Priya Sharma", "Ananya Reddy", "Sneha Patel", "Kavya Rao", "Meera Kumar", "Divya Singh"];

function Notifications() {
  const profile = JSON.parse(localStorage.getItem("twoheartsProfile") || "{}");
  const interests = (() => {
    try {
      return JSON.parse(localStorage.getItem("twoheartsInterests") || "[]");
    } catch {
      return [];
    }
  })();

  const updates = [
    ...interests.map((id) => ({
      id: `interest-${id}`,
      icon: Heart,
      title: "Interest sent",
      detail: `Your interest in ${matchNames[id - 1] || "a profile"} is waiting for a response.`,
      link: "/matches",
      action: "View matches",
    })),
    ...(!profile.profession || !profile.city ? [{
      id: "profile-update",
      icon: UserRound,
      title: "Complete your profile",
      detail: "Add your profession and city to help partners learn about you.",
      link: "/create-profile",
      action: "Update profile",
    }] : []),
  ];

  return (
    <main className="notifications-page">
      <Link className="notifications-back" to="/dashboard">← Back to dashboard</Link>
      <header className="notifications-title">
        <span><Bell size={22} /></span>
        <div><h1>Notifications</h1><p>Your interests and account updates</p></div>
      </header>
      {updates.length ? (
        <section className="notifications-list" aria-label="Your updates">
          {updates.map(({ id, icon: Icon, title, detail, link, action }) => (
            <article className="notifications-card" key={id}>
              <span className="notifications-icon"><Icon size={19} /></span>
              <div><h2>{title}</h2><p>{detail}</p><Link to={link}>{action} →</Link></div>
            </article>
          ))}
        </section>
      ) : (
        <section className="notifications-empty"><Bell size={28} /><h2>You’re all caught up</h2><p>New interests and account updates will appear here.</p></section>
      )}
    </main>
  );
}

export default Notifications;
