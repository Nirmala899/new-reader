import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.json({ error: "Please log in to edit posts." }, { status: 401 });
  }

  const post = await prisma.post.findUnique({
    where: { id },
    select: { authorId: true },
  });

  if (!post) {
    return NextResponse.json({ error: "Post not found." }, { status: 404 });
  }

  if (post.authorId !== currentUser.id) {
    return NextResponse.json({ error: "You do not have permission to edit this post." }, { status: 403 });
  }

  const body = await request.json();
  const { title, content, access } = body as {
    title?: string;
    content?: string;
    access?: "PUBLIC" | "PREMIUM";
  };
  
  const normalizedTitle = title?.trim();
  const normalizedContent = content?.trim();
  const normalizedAccess = access === "PREMIUM" ? "PREMIUM" : "PUBLIC";

  if (!normalizedTitle || !normalizedContent) {
    return NextResponse.json({ error: "Title and content are required." }, { status: 400 });
  }

  const updatedPost = await prisma.post.update({
    where: { id },
    data: {
      title: normalizedTitle,
      content: normalizedContent,
      access: normalizedAccess,
    },
  });

  revalidatePath("/");
  revalidatePath(`/post/${updatedPost.id}`);
  revalidatePath(`/profile/${currentUser.id}`);

  return NextResponse.json(updatedPost, { status: 200 });
}
