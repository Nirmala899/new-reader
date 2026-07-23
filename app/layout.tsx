import type { Metadata } from "next";
import Link from "next/link";
import { Toaster } from "react-hot-toast";
import { getCurrentUser } from "@/lib/auth";
import { LogoutButton } from "@/components/logout-button";
import "./globals.css";
export const metadata: Metadata = {
  title: "New Reader",
  description: "An editorial reading platform for thoughtful community publishing.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const currentUser = await getCurrentUser();

  return (
    <html lang="en">
      <body>
        <Toaster position="bottom-right" />
        <div className="site-shell">
          <header className="site-header">
            <div className="site-header-inner">
              <Link href="/" className="brand-mark">
                <span className="brand-kicker">NR</span>
                <span>
                  <strong>New Reader</strong>
                  <small>Publish slowly. Read deeply.</small>
                </span>
              </Link>
              <nav className="top-nav">
                <Link href="/">Home</Link>
                <Link href="/create">Write</Link>
                <AuthNav currentUser={currentUser} />
              </nav>
            </div>
          </header>
          {children}
          <footer className="site-footer">
            <div className="site-footer-inner">
              <p>Built for reflective writing, discussion, and community publishing.</p>
              <div className="footer-links">
                <Link href="/">Discover</Link>
                <Link href="/create">Start writing</Link>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}

async function AuthNav({
  currentUser,
}: {
  currentUser: Awaited<ReturnType<typeof getCurrentUser>>;
}) {
  if (!currentUser) {
    return (
      <>
        <Link href="/register">Register</Link>
        <Link href="/login">Login</Link>
      </>
    );
  }

  return (
    <>
      <Link href={`/profile/${currentUser.id}`}>{currentUser.name ?? currentUser.email}</Link>
      <span className="role-badge">{currentUser.role}</span>
      <LogoutButton />
    </>
  );
}
