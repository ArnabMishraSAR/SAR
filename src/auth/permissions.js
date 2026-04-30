// Mirrors SAR-Website/lib/auth.js hasPermission()
export const hasPermission = (user, permission) => {
  if (!user) return false;
  if (user.role === "admin") return true;
  if (user.role === "csr" && permission === "Inquiries") return true;
  return user.permissions?.includes(permission) || false;
};

export const isAdmin = (user) => user?.role === "admin";
export const isCSR = (user) => user?.role === "csr";
export const isMember = (user) => user?.role === "member";
