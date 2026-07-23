import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { EditForm } from "./edit-form";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditPage({ params }: PageProps) {
  const { id } = await params;
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return (
      <main>
        <section className="compose-layout">
          <section className="form-card compose-card">
            <p className="eyebrow">Author access required</p>
            <h2>Please log in to edit posts.</h2>
            <div className="hero-actions">
              <Link href="/login" className="button-link button-link-primary">
                Login
              </Link>
            </div>
          </section>
        </section>
      </main>
    );
  }

  const post = await prisma.post.findUnique({
    where: { id },
  });

  if (!post) {
    notFound();
  }

  if (post.authorId !== currentUser.id) {
    return (
      <main>
        <section className="compose-layout">
          <section className="form-card compose-card">
            <p className="eyebrow">Unauthorized</p>
            <h2>You do not have permission to edit this post.</h2>
            <div className="hero-actions">
              <Link href="/" className="button-link button-link-primary">
                Return Home
              </Link>
            </div>
          </section>
        </section>
      </main>
    );
  }

  return (
    <main>
      <section className="compose-layout">
        <div className="compose-intro">
          <p className="eyebrow">Writer studio</p>
          <h1>Editing your post</h1>
          <p className="hero-copy">
            Make corrections, update access levels, or rewrite sections of your post. Keep in mind that changes are immediate.
          </p>
          <Link href={`/post/${post.id}`} className="text-link">
            Back to post
          </Link>
        </div>

        <EditForm post={post} />
      </section>
    </main>
  );
}
