"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

type EditFormProps = {
  post: {
    id: string;
    title: string;
    content: string;
    access: "PUBLIC" | "PREMIUM";
  };
};

export function EditForm({ post }: EditFormProps) {
  const router = useRouter();
  const [title, setTitle] = useState(post.title);
  const [content, setContent] = useState(post.content);
  const [access, setAccess] = useState<"PUBLIC" | "PREMIUM">(post.access);
  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setIsLoading(true);

    const response = await fetch(`/api/posts/${post.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content, access }),
    });

    const data = (await response.json().catch(() => null)) as { id?: string; error?: string } | null;
    setIsLoading(false);

    if (!response.ok) {
      const errorMsg = data?.error ?? "Unable to update post";
      setMessage(errorMsg);
      toast.error(errorMsg);
      return;
    }

    toast.success("Post updated successfully!");
    router.refresh();
    router.push(`/post/${post.id}`);
  }

  return (
    <section className="form-card compose-card">
      <p className="helper-text">Update your post details below.</p>
      <form onSubmit={handleSubmit}>
        <label>
          Title
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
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
            rows={12}
            required
          />
        </label>
        <button type="submit" disabled={isLoading}>
          {isLoading ? "Saving changes..." : "Save changes"}
        </button>
      </form>
      {message ? <div className="message">{message}</div> : null}
    </section>
  );
}
