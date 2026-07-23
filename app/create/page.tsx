import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { CreateForm } from "./create-form";

export default async function CreatePage() {
  const currentUser = await getCurrentUser();
  const isAuthor = currentUser?.role === "AUTHOR";

  return (
    <main>
      <section className="compose-layout">
        <div className="compose-intro">
          <p className="eyebrow">Writer studio</p>
          <h1>Turn a thought into a publishable piece.</h1>
          <p className="hero-copy">
            This screen leans into the focused editor feeling you see on publishing platforms, while staying simple
            enough for your current backend.
          </p>
          <div className="side-card">
            <p className="eyebrow">Before you publish</p>
            <ul className="clean-list">
              <li>Only author accounts can publish new work.</li>
              <li>Readers can still browse public posts without logging in.</li>
              <li>Premium posts are reserved for signed-in members.</li>
              <li>Lead with a title that sounds like an argument, not a label.</li>
            </ul>
          </div>
          <Link href="/" className="text-link">
            Back to home
          </Link>
        </div>

        {isAuthor ? (
          <CreateForm />
        ) : (
          <section className="form-card compose-card">
            <p className="eyebrow">Author access required</p>
            <h2>{currentUser ? "Your account is a reader account." : "Please log in as an author."}</h2>
            <p className="helper-text">
              Only authors can publish. Readers can sign in to unlock premium posts, comments, and likes.
            </p>
            <div className="hero-actions">
              {!currentUser ? (
                <>
                  <Link href="/login" className="button-link button-link-primary">
                    Login
                  </Link>
                  <Link href="/register" className="button-link button-link-secondary">
                    Register as author
                  </Link>
                </>
              ) : (
                <Link href="/" className="button-link button-link-primary">
                  Return home
                </Link>
              )}
            </div>
          </section>
        )}
      </section>
    </main>
  );
}
