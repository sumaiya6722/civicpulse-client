import RoleGuard from "../components/RoleGuard";

export const instant = false;

export default function AdminLayout({ children }) {
  return (
    <RoleGuard allowedRoles={["admin"]}>
      {children}
    </RoleGuard>
  );
}