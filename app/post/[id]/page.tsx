import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { LikeButton } from "@/components/like-button";
import { prisma } from "@/lib/prisma";
import { CommentForm } from "./post-client";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function PostPage({ params }: PageProps) {
  const { id } = await params;
  const currentUser = await getCurrentUser();

  const post = await prisma.post.findUnique({
    where: { id },
    include: {
      author: true,
      comments: {
        orderBy: { createdAt: "desc" },
        include: {
          author: true,
        },
      },
      _count: {
        select: {
          likes: true,
        },
      },
      ...(currentUser
        ? {
            likes: {
              where: { userId: currentUser.id },
              select: { id: true },
            },
          }
        : {}),
    },
  });

  if (!post) {
    notFound();
  }

  const isPremiumLocked = post.access === "PREMIUM" && !currentUser;
  const preview = post.content.split(/\s+/).slice(0, 70).join(" ");

  return (
    <main>
      <section className="reading-layout">
        <article>
          <section className="post-hero reading-hero">
            <p className="eyebrow">{post.access === "PREMIUM" ? "Premium essay" : "Public essay"}</p>
            <h1>{post.title}</h1>
            <p className="helper-text">
              By <Link href={`/profile/${post.authorId}`}>{post.author.name ?? post.author.email}</Link> |{" "}
              {new Date(post.createdAt).toLocaleDateString("en-IN")} | {post._count.likes} likes
              {currentUser?.id === post.authorId && (
                <> | <Link href={`/edit/${post.id}`} style={{textDecoration: 'underline'}}>Edit post</Link></>
              )}
            </p>
          </section>

          <article className="post-body reading-body">
            <p>{isPremiumLocked ? `${preview}${post.content.length > preview.length ? "..." : ""}` : post.content}</p>
          </article>

          {isPremiumLocked ? (
            <section className="empty-state">
              <h3>Premium story</h3>
              <p>Sign in or register to unlock the full article, comments, and likes.</p>
              <div className="hero-actions">
                <Link href="/login" className="button-link button-link-primary">
                  Login
                </Link>
                <Link href="/register" className="button-link button-link-secondary">
                  Register
                </Link>
              </div>
            </section>
          ) : null}

          <LikeButton
            postId={post.id}
            initialLiked={Boolean(Array.isArray(post.likes) && post.likes.length)}
            initialCount={post._count.likes}
            canLike={Boolean(currentUser)}
          />

          {!isPremiumLocked ? (
            <>
              <section className="section-header">
                <div>
                  <p className="eyebrow">Discussion</p>
                  <h2>{post.comments.length} responses</h2>
                </div>
                <Link href="/" className="text-link">
                  Back to home
                </Link>
              </section>

              <CommentForm postId={post.id} isLoggedIn={Boolean(currentUser)} />

              <section className="card-list">
                {post.comments.length === 0 ? (
                  <article className="empty-state">
                    <h3>No comments yet</h3>
                    <p>Be the first person to respond to this post.</p>
                  </article>
                ) : (
                  post.comments.map((comment) => (
                    <article key={comment.id} className="comment-card">
                      <div className="post-card-meta">
                        <span>{comment.author.name ?? comment.author.email}</span>
                        <span>{new Date(comment.createdAt).toLocaleDateString("en-IN")}</span>
                      </div>
                      <p>{comment.content}</p>
                    </article>
                  ))
                )}
              </section>
            </>
          ) : null}
        </article>

        <aside className="side-panel">
          <div className="side-card">
            <p className="eyebrow">Author</p>
            <h2>{post.author.name ?? "Anonymous writer"}</h2>
            <p className="helper-text">{post.author.email}</p>
            <Link href={`/profile/${post.authorId}`} className="text-link">
              Open full profile
            </Link>
          </div>
          <div className="side-card">
            <p className="eyebrow">Reading notes</p>
            <div className="mini-stat-grid">
              <div className="mini-stat">
                <strong>{Math.max(1, Math.ceil(post.content.split(/\s+/).length / 180))}</strong>
                <span>Min read</span>
              </div>
              <div className="mini-stat">
                <strong>{post.comments.length}</strong>
                <span>Comments</span>
              </div>
              <div className="mini-stat">
                <strong>{post.access === "PREMIUM" ? "Members" : "Open"}</strong>
                <span>Access</span>
              </div>
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
}
