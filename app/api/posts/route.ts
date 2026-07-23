import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const currentUser = await getCurrentUser();
  const posts = await prisma.post.findMany({
    where: currentUser ? undefined : { access: "PUBLIC" },
    orderBy: { createdAt: "desc" },
    include: {
      author: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      _count: {
        select: {
          comments: true,
          likes: true,
        },
      },
    },
  });

  return NextResponse.json(posts);
}

export async function POST(request: Request) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.json({ error: "Please log in to publish a post." }, { status: 401 });
  }

  if (currentUser.role !== "AUTHOR") {
    return NextResponse.json({ error: "Only author accounts can publish posts." }, { status: 403 });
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

  const post = await prisma.post.create({
    data: {
      title: normalizedTitle,
      content: normalizedContent,
      access: normalizedAccess,
      authorId: currentUser.id,
    },
  });

  revalidatePath("/");
  revalidatePath(`/post/${post.id}`);
  revalidatePath(`/profile/${currentUser.id}`);

  return NextResponse.json(post, { status: 201 });
}
