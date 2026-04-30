// Single source of truth for "where should this user land after auth?"
// Used by app/index.jsx (boot redirect) and app/login.jsx (post-login redirect).
export const landingRouteFor = (user) => {
  if (!user) return "/login";
  if (user.mustChangePassword) return "/change-password";
  switch (user.role) {
    case "admin":
      return "/(tabs)/dashboard";
    case "csr":
      return "/(tabs)/inquiries";
    case "member":
      return "/(tabs)/profile";
    default:
      return "/(tabs)/dashboard";
  }
};
