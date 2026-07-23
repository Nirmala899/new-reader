import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ProfilePage({ params }: PageProps) {
  const { id } = await params;
  const currentUser = await getCurrentUser();

  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      posts: {
        where: currentUser ? undefined : { access: "PUBLIC" },
        orderBy: { createdAt: "desc" },
      },
      comments: {
        orderBy: { createdAt: "desc" },
        include: {
          post: true,
        },
        take: 5,
      },
      _count: {
        select: {
          posts: true,
          comments: true,
          likes: true,
        },
      },
    },
  });

  if (!user) {
    notFound();
  }

  return (
    <main>
      <section className="profile-hero">
        <div className="profile-avatar">{(user.name ?? user.email).slice(0, 1).toUpperCase()}</div>
        <div>
          <p className="eyebrow">Writer profile</p>
          <h1>{user.name ?? "Unnamed author"}</h1>
          <p className="hero-copy">{user.email}</p>
          <p className="helper-text">Role: {user.role.toLowerCase()}</p>
        </div>
        <div className="stats-row">
          <div className="stat-card">
            <strong>{user._count.posts}</strong>
            <span>Posts</span>
          </div>
          <div className="stat-card">
            <strong>{user._count.comments}</strong>
            <span>Comments</span>
          </div>
          <div className="stat-card">
            <strong>{user._count.likes}</strong>
            <span>Likes</span>
          </div>
        </div>
      </section>

      <section className="content-split">
        <div>
          <section className="section-header">
            <div>
              <p className="eyebrow">Writing</p>
              <h2>Published posts</h2>
            </div>
            <Link href="/" className="text-link">
              Back to home
            </Link>
          </section>

          {user.posts.length === 0 ? (
            <section className="empty-state">
              <h3>No posts yet</h3>
              <p>This user has an account but has not published anything yet.</p>
            </section>
          ) : (
            <section className="card-list">
              {user.posts.map((post) => (
                <article key={post.id} className="post-card post-card-compact">
                  <div className="post-card-meta">
                    <span>{new Date(post.createdAt).toLocaleDateString("en-IN")}</span>
                    <span>{Math.max(1, Math.ceil(post.content.split(/\s+/).length / 180))} min read</span>
                    <span>{post.access === "PREMIUM" ? "Premium" : "Public"}</span>
                  </div>
                  <h3>
                    <Link href={`/post/${post.id}`}>{post.title}</Link>
                  </h3>
                  <p>{post.content}</p>
                </article>
              ))}
            </section>
          )}
        </div>

        <aside className="side-panel">
          <div className="side-card">
            <p className="eyebrow">Recent comments</p>
            {user.comments.length === 0 ? (
              <p className="helper-text">Comments from this user will appear here.</p>
            ) : (
              <div className="author-list">
                {user.comments.map((comment) => (
                  <Link key={comment.id} href={`/post/${comment.postId}`} className="author-row">
                    <span className="author-avatar">C</span>
                    <span>
                      <strong>{comment.post.title}</strong>
                      <small>{new Date(comment.createdAt).toLocaleDateString("en-IN")}</small>
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </aside>
      </section>
    </main>
  );
}
