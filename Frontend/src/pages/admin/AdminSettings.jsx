import { useState } from "react";
import { Save } from "lucide-react";

function AdminSettings() {
  const [saved, setSaved] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    setSaved(true);
  };

  return (
    <main className="admin-content">
      <div className="admin-page-heading">
        <div>
          <h1>Admin Settings</h1>
          <p>Manage the basic details for your TwoHearts admin panel.</p>
        </div>
      </div>
      <form className="admin-form" onSubmit={handleSubmit}>
        <div className="admin-form-group">
          <label htmlFor="admin-name">Display name</label>
          <input id="admin-name" name="name" defaultValue="Admin User" required />
        </div>
        <div className="admin-form-group">
          <label htmlFor="admin-email">Email address</label>
          <input id="admin-email" name="email" type="email" defaultValue="admin@twohearts.com" required />
        </div>
        <button className="admin-primary-btn" type="submit"><Save size={16} /> Save settings</button>
        {saved && <p role="status">Settings saved.</p>}
      </form>
    </main>
  );
}

export default AdminSettings;
