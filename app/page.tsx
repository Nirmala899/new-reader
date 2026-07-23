import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const currentUser = await getCurrentUser();
  const canReadPremium = Boolean(currentUser);

  const [posts, authors] = await Promise.all([
    prisma.post.findMany({
      where: canReadPremium ? undefined : { access: "PUBLIC" },
      orderBy: { createdAt: "desc" },
      include: {
        author: true,
        _count: {
          select: {
            comments: true,
            likes: true,
          },
        },
      },
    }),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: {
            posts: true,
            comments: true,
          },
        },
      },
      take: 4,
    }),
  ]);
  const [featuredPost, ...recentPosts] = posts;
  const topicPills = ["Essays", "Technology", "Culture", "Community", "Learning", "Ideas"];

  return (
    <main>
      <section className="homepage-grid">
        <div className="hero editorial-hero">
          <p className="eyebrow">Editorial feed</p>
          <h1>A calmer home for essays, builders, and sharp ideas.</h1>
          <p className="hero-copy">
            Inspired by Medium&apos;s guided feed, Hashnode&apos;s writer-first publishing, and DEV&apos;s active
            community rhythm, but shaped into a warmer editorial product for your own platform.
          </p>
          <div className="hero-actions">
            {currentUser?.role === "AUTHOR" ? (
              <Link href="/create" className="button-link button-link-primary">
                Publish a story
              </Link>
            ) : currentUser ? (
              <Link href="/register" className="button-link button-link-primary">
                Create an author account
              </Link>
            ) : (
              <Link href="/register" className="button-link button-link-primary">
                Join the platform
              </Link>
            )}
            <Link href={currentUser ? "/create" : "/login"} className="button-link button-link-secondary">
              {currentUser ? "Open writer studio" : "Member login"}
            </Link>
          </div>
          <div className="topic-row">
            {topicPills.map((topic) => (
              <span key={topic} className="topic-pill">
                {topic}
              </span>
            ))}
          </div>
        </div>

        <aside className="side-panel">
          <div className="side-card">
            <p className="eyebrow">Why it feels different</p>
            <h2>Reading first, community second, clutter last.</h2>
            <ul className="clean-list">
              <li>Public stories are visible to everyone.</li>
              <li>Premium stories unlock after login.</li>
              <li>Only author accounts can publish.</li>
            </ul>
          </div>
          <div className="side-card">
            <p className="eyebrow">Start here</p>
            <div className="stacked-links">
              <Link href="/register">Create your account</Link>
              <Link href="/create">Publish your first article</Link>
              <Link href="/login">Return to your desk</Link>
            </div>
          </div>
        </aside>
      </section>

      <section className="section-header home-section">
        <div>
          <p className="eyebrow">Featured</p>
          <h2>Today&apos;s lead story</h2>
        </div>
      </section>

      {posts.length === 0 ? (
        <section className="empty-state">
          <h3>No posts yet</h3>
          <p>The first author post will appear here. Guests see public stories, members unlock premium ones.</p>
          <Link href="/create" className="button-link button-link-primary">
            Write the first post
          </Link>
        </section>
      ) : (
        <>
          {featuredPost ? (
            <article className="feature-card">
              <div className="feature-card-copy">
                <div className="post-card-meta">
                  <span>{featuredPost.author.name ?? featuredPost.author.email}</span>
                  <span>{new Date(featuredPost.createdAt).toLocaleDateString("en-IN")}</span>
                  <span>{featuredPost.access === "PREMIUM" ? "Premium" : "Public"}</span>
                </div>
                <h3>
                  <Link href={`/post/${featuredPost.id}`}>{featuredPost.title}</Link>
                </h3>
                <p>{featuredPost.content}</p>
                <div className="feature-actions">
                  <Link href={`/post/${featuredPost.id}`} className="button-link button-link-primary">
                    Read feature
                  </Link>
                  <Link href={`/profile/${featuredPost.authorId}`} className="text-link">
                    Meet the author
                  </Link>
                </div>
              </div>
              <div className="feature-card-stats">
                <div className="mini-stat">
                  <strong>{featuredPost._count.comments}</strong>
                  <span>Responses</span>
                </div>
                <div className="mini-stat">
                  <strong>{featuredPost._count.likes}</strong>
                  <span>Appreciations</span>
                </div>
                <div className="mini-stat">
                  <strong>{Math.max(1, Math.ceil(featuredPost.content.split(/\s+/).length / 180))}</strong>
                  <span>Min read</span>
                </div>
              </div>
            </article>
          ) : null}

          <section className="content-split">
            <div>
              <div className="section-header home-section">
                <div>
                  <p className="eyebrow">Latest</p>
                  <h2>Recent writing from the platform</h2>
                </div>
              </div>
              <section className="card-list">
                {recentPosts.map((post) => (
                  <article key={post.id} className="post-card post-card-compact">
                    <div className="post-card-meta">
                      <span>{post.author.name ?? post.author.email}</span>
                      <span>{new Date(post.createdAt).toLocaleDateString("en-IN")}</span>
                      <span>{post.access === "PREMIUM" ? "Premium" : "Public"}</span>
                    </div>
                    <h3>
                      <Link href={`/post/${post.id}`}>{post.title}</Link>
                    </h3>
                    <p>{post.content}</p>
                    <div className="post-card-footer">
                      <Link href={`/post/${post.id}`}>Read post</Link>
                      <span>
                        {post._count.comments} comments | {post._count.likes} likes
                      </span>
                    </div>
                  </article>
                ))}
              </section>
            </div>

            <aside className="side-panel">
              <div className="side-card">
                <p className="eyebrow">Writers to watch</p>
                <div className="author-list">
                  {authors.map((author) => (
                    <Link key={author.id} href={`/profile/${author.id}`} className="author-row">
                      <span className="author-avatar">{(author.name ?? author.email).slice(0, 1).toUpperCase()}</span>
                      <span>
                        <strong>{author.name ?? author.email}</strong>
                        <small>
                          {author.role.toLowerCase()} | {author._count.posts} posts | {author._count.comments} comments
                        </small>
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
              <div className="side-card">
                <p className="eyebrow">Access</p>
                <p className="helper-text">{canReadPremium ? "You can read public and premium posts." : "You are browsing as a guest, so only public posts are visible."}</p>
              </div>
            </aside>
          </section>
        </>
      )}
    </main>
  );
}
