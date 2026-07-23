"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type LikeButtonProps = {
  postId: string;
  initialLiked: boolean;
  initialCount: number;
  canLike: boolean;
};

export function LikeButton({ postId, initialLiked, initialCount, canLike }: LikeButtonProps) {
  const router = useRouter();
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleLike() {
    if (!canLike) {
      setMessage("Please log in to like this post.");
      return;
    }

    setIsLoading(true);
    setMessage(null);

    const response = await fetch(`/api/posts/${postId}/like`, {
      method: liked ? "DELETE" : "POST",
    });

    const data = (await response.json().catch(() => null)) as { error?: string } | null;

    setIsLoading(false);

    if (!response.ok) {
      setMessage(data?.error ?? "Unable to update your like.");
      return;
    }

    setLiked((current) => !current);
    setCount((current) => current + (liked ? -1 : 1));
    router.refresh();
  }

  return (
    <div className="like-block">
      <button type="button" onClick={handleLike} disabled={isLoading} className="button-link button-link-secondary">
        {isLoading ? "Saving..." : liked ? "Unlike post" : "Like post"}
      </button>
      <span className="text-link">{count} likes</span>
      {message ? <p className="helper-text">{message}</p> : null}
    </div>
  );
}
