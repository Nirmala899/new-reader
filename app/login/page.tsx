"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setIsLoading(true);

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    setIsLoading(false);

    if (response.ok) {
      setMessage("Login successful. Redirecting to home...");
      setTimeout(() => {
        window.location.href = "/";
      }, 500);
      return;
    }

    const text = await response.text();
    setMessage(text || "Invalid login credentials");
  }

  return (
    <main>
      <section className="auth-layout">
        <div className="auth-aside">
          <p className="eyebrow">Welcome back</p>
          <h1>Return to your reading desk.</h1>
          <p className="hero-copy">
            Inspired by community publishing products, this sign-in flow keeps the action compact while still giving
            the page a proper editorial frame.
          </p>
          <div className="side-card">
            <p className="eyebrow">Inside your account</p>
            <ul className="clean-list">
              <li>Readers unlock premium posts, comments, and likes.</li>
              <li>Authors can publish public or premium posts.</li>
              <li>Profiles now reflect your role on the platform.</li>
            </ul>
          </div>
        </div>

        <section className="form-card auth-card">
          <p className="eyebrow">Login</p>
          <h2>Sign in</h2>
          <form onSubmit={handleSubmit}>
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
                placeholder="Enter your password"
              />
            </label>
            <button type="submit" disabled={isLoading}>
              {isLoading ? "Signing in..." : "Login"}
            </button>
          </form>
          {message ? <div className="message">{message}</div> : null}
          <div className="link-row">
            <Link href="/register">Need an account? Register</Link>
          </div>
        </section>
      </section>
    </main>
  );
}
