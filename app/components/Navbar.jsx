"use client";
import { Suspense } from "react";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "../../lib/auth-client";


const roleLinks = {
  citizen: [
    { label: "Dashboard", href: "/citizen/dashboard" },
    { label: "My Issues", href: "/citizen/issues" },
    { label: "Report Issue", href: "/citizen/issues/new" },
  ],
  admin: [
    { label: "Dashboard", href: "/admin/dashboard" },
    { label: "Issues", href: "/admin/issues" },
    { label: "Departments", href: "/admin/departments" },
    { label: "Teams", href: "/admin/teams" },
    { label: "Staff", href: "/admin/staff" },
  ],
  department: [
    { label: "Dashboard", href: "/department/dashboard" },
    { label: "Issues", href: "/department/issues" },
  ],
  maintenance: [
    { label: "Dashboard", href: "/maintenance/dashboard" },
  ],
};





function NavbarContent()  {
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const accountType = user?.accountType;

  const links = user
    ? roleLinks[accountType] || []
    : [];

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await authClient.signOut();
      setMenuOpen(false);
      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setLoggingOut(false);
    }
  };

  const closeMenu = () => setMenuOpen(false);

  const linkClass = (href) =>
    `block rounded-lg px-3 py-2 text-sm font-medium transition ${
      pathname === href
        ? "bg-cyan-100 text-cyan-800"
        : "text-gray-700 hover:bg-gray-100"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white shadow-sm">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          onClick={closeMenu}
          className="flex items-center gap-2"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-300 text-xl font-bold text-white hover:bg-cyan-500">
            G
          </span>
          <span className="text-xl font-bold text-gray-900">
            Gov<span className="text-cyan-500">Tech</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-2 md:flex">
          <Link href="/" className={linkClass("/")}>
            Home
          </Link>

          {!isPending &&
            links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={linkClass(link.href)}
              >
                {link.label}
              </Link>
            ))}

          {!isPending && !user && (
            <>
              <Link href="/login" className={linkClass("/login")}>
                Sign In
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-500"
              >
                Create Account
              </Link>
            </>
          )}

          {!isPending && user && (
            <>
              <span className="ml-2 max-w-36 truncate text-sm text-gray-500">
                {user.name}
              </span>
              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
              >
                {loggingOut ? "Logging out..." : "Log Out"}
              </button>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </nav>

      {/* Mobile navigation */}
      {menuOpen && (
        <div className="border-t border-gray-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            <Link href="/" onClick={closeMenu} className={linkClass("/")}>
              Home
            </Link>

            {!isPending &&
              links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMenu}
                  className={linkClass(link.href)}
                >
                  {link.label}
                </Link>
              ))}

            {!isPending && !user && (
              <>
                <Link
                  href="/login"
                  onClick={closeMenu}
                  className={linkClass("/login")}
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={closeMenu}
                  className={linkClass("/register")}
                >
                  Create Account
                </Link>
              </>
            )}

            {!isPending && user && (
              <>
                <p className="px-3 py-2 text-sm text-gray-500">
                  Signed in as {user.name}
                </p>
                <button
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="rounded-lg px-3 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50"
                >
                  {loggingOut ? "Logging out..." : "Log Out"}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}


export default function Navbar() {
  return (
    <Suspense fallback={null}>
      <NavbarContent />
    </Suspense>
  );
}