
const ADMIN_EMAIL = "admin@twohearts.com";
const ADMIN_PASSWORD = "Admin@123";

const ADMIN_STORAGE_KEY = "twoheartsAdminSession";

// Admin login validation
export const adminLogin = (email, password) => {
  if (
    email.trim().toLowerCase() === ADMIN_EMAIL &&
    password === ADMIN_PASSWORD
  ) {
    const adminSession = {
      email: ADMIN_EMAIL,
      role: "admin",
      isAuthenticated: true,
      loginTime: new Date().toISOString(),
    };

    localStorage.setItem(
      ADMIN_STORAGE_KEY,
      JSON.stringify(adminSession)
    );

    return {
      success: true,
      message: "Admin login successful",
    };
  }

  return {
    success: false,
    message: "Invalid admin email or password",
  };
};

// Check admin authentication
export const isAdminAuthenticated = () => {
  try {
    const session = JSON.parse(
      localStorage.getItem(ADMIN_STORAGE_KEY)
    );

    return (
      session?.isAuthenticated === true &&
      session?.role === "admin"
    );
  } catch {
    return false;
  }
};

// Get admin session
export const getAdminSession = () => {
  try {
    return JSON.parse(
      localStorage.getItem(ADMIN_STORAGE_KEY)
    );
  } catch {
    return null;
  }
};

// Admin logout
export const adminLogout = () => {
  localStorage.removeItem(ADMIN_STORAGE_KEY);
};
