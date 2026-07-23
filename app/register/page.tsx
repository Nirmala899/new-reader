"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"READER" | "AUTHOR">("READER");
  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setIsLoading(true);

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role }),
    });

    setIsLoading(false);

    if (response.ok) {
      setMessage("Registration successful. Redirecting to home...");
      setTimeout(() => {
        router.refresh();
        router.push("/");
      }, 1000);
      return;
    }

    const text = await response.text();
    setMessage(text || "Unable to register");
  }

  return (
    <main>
      <section className="auth-layout">
        <div className="auth-aside">
          <p className="eyebrow">Join New Reader</p>
          <h1>Create a profile worth following.</h1>
          <p className="hero-copy">
            Writer identity is a big part of products like Hashnode and Medium, so this page now treats registration
            like the start of a publishing profile, not just a form.
          </p>
          <div className="side-card">
            <p className="eyebrow">What you unlock</p>
            <ul className="clean-list">
              <li>Reader accounts unlock premium posts, comments, and likes.</li>
              <li>Author accounts can publish essays with access control.</li>
              <li>Both roles get a visible public profile.</li>
            </ul>
          </div>
        </div>

        <section className="form-card auth-card">
          <p className="eyebrow">Register</p>
          <h2>Create your account</h2>
          <form onSubmit={handleSubmit}>
            <label>
              Name
              <input value={name} onChange={(event) => setName(event.target.value)} placeholder="How readers know you" />
            </label>
            <label>
              Email
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                placeholder="you@example.com"
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                placeholder="Choose a strong password"
              />
            </label>
            <label>
              Account type
              <select value={role} onChange={(event) => setRole(event.target.value as "READER" | "AUTHOR")}>
                <option value="READER">Reader</option>
                <option value="AUTHOR">Author</option>
              </select>
            </label>
            <button type="submit" disabled={isLoading}>
              {isLoading ? "Registering..." : "Register"}
            </button>
          </form>
          {message ? <div className="message">{message}</div> : null}
          <div className="link-row">
            <Link href="/login">Already have an account? Login</Link>
          </div>
        </section>
      </section>
    </main>
  );
}
