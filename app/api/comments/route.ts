import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.json({ error: "Please log in to comment on posts." }, { status: 401 });
  }

  const body = await request.json();
  const { postId, content } = body as {
    postId?: string;
    content?: string;
  };
  const normalizedContent = content?.trim();
  const normalizedPostId = postId?.trim();

  if (!normalizedPostId || !normalizedContent) {
    return NextResponse.json({ error: "Post id and content are required." }, { status: 400 });
  }

  const post = await prisma.post.findUnique({ where: { id: normalizedPostId } });

  if (!post) {
    return NextResponse.json({ error: "Post not found." }, { status: 404 });
  }

  if (post.access === "PREMIUM" && !currentUser) {
    return NextResponse.json({ error: "Please log in to comment on premium posts." }, { status: 401 });
  }

  const comment = await prisma.comment.create({
    data: {
      content: normalizedContent,
      authorId: currentUser.id,
      postId: post.id,
    },
  });

  revalidatePath("/");
  revalidatePath(`/post/${post.id}`);
  revalidatePath(`/profile/${currentUser.id}`);

  return NextResponse.json(comment, { status: 201 });
}
