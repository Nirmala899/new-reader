"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function CommentForm({ postId, isLoggedIn }: { postId: string; isLoggedIn: boolean }) {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isLoggedIn) {
      setMessage("Please log in to comment on this post.");
      return;
    }

    setMessage(null);
    setIsLoading(true);

    const response = await fetch("/api/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ postId, content }),
    });

    const data = (await response.json().catch(() => null)) as { error?: string } | null;
    setIsLoading(false);

    if (!response.ok) {
      setMessage(data?.error ?? "Unable to add comment");
      return;
    }

    setContent("");
    setMessage("Comment added.");
    router.refresh();
  }

  return (
    <section className="form-card comment-form-card">
      <p className="eyebrow">Add a response</p>
      {isLoggedIn ? (
        <form onSubmit={handleSubmit}>
          <label>
            Comment
            <textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Add your thoughts..."
              rows={5}
              required
            />
          </label>
          <button type="submit" disabled={isLoading}>
            {isLoading ? "Posting..." : "Post comment"}
          </button>
        </form>
      ) : (
        <div className="stacked-links">
          <p className="helper-text">You need an account to join the discussion.</p>
          <Link href="/login" className="button-link button-link-primary">
            Login to comment
          </Link>
        </div>
      )}
      {message ? <div className="message">{message}</div> : null}
    </section>
  );
}
