"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function CreateForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [access, setAccess] = useState<"PUBLIC" | "PREMIUM">("PUBLIC");
  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setIsLoading(true);

    const response = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content, access }),
    });

    const data = (await response.json().catch(() => null)) as { id?: string; error?: string } | null;
    setIsLoading(false);

    if (!response.ok) {
      setMessage(data?.error ?? "Unable to create post");
      return;
    }

    setMessage("Post created. Opening it now...");
    if (data?.id) {
      setTimeout(() => router.push(`/post/${data.id}`), 500);
    }
  }

  return (
    <section className="form-card compose-card">
      <p className="helper-text">Only author accounts can publish. Choose whether this article is public or premium.</p>
      <form onSubmit={handleSubmit}>
        <label>
          Title
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="What idea are you publishing today?"
            required
          />
        </label>
        <label>
          Access level
          <select value={access} onChange={(event) => setAccess(event.target.value as "PUBLIC" | "PREMIUM")}>
            <option value="PUBLIC">Public post</option>
            <option value="PREMIUM">Premium post</option>
          </select>
        </label>
        <label>
          Content
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Write your thoughts here..."
            rows={12}
            required
          />
        </label>
        <button type="submit" disabled={isLoading}>
          {isLoading ? "Publishing..." : "Publish post"}
        </button>
      </form>
      {message ? <div className="message">{message}</div> : null}
    </section>
  );
}
