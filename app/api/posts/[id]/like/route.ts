import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type RouteProps = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(_: Request, { params }: RouteProps) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.json({ error: "Please log in to like posts." }, { status: 401 });
  }

  const { id } = await params;
  const post = await prisma.post.findUnique({ where: { id } });

  if (!post) {
    return NextResponse.json({ error: "Post not found." }, { status: 404 });
  }

  await prisma.like.upsert({
    where: {
      userId_postId: {
        userId: currentUser.id,
        postId: id,
      },
    },
    update: {},
    create: {
      userId: currentUser.id,
      postId: id,
    },
  });

  revalidatePath("/");
  revalidatePath(`/post/${id}`);
  revalidatePath(`/profile/${post.authorId}`);

  return NextResponse.json({ liked: true });
}

export async function DELETE(_: Request, { params }: RouteProps) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.json({ error: "Please log in to unlike posts." }, { status: 401 });
  }

  const { id } = await params;
  const post = await prisma.post.findUnique({ where: { id } });

  if (!post) {
    return NextResponse.json({ error: "Post not found." }, { status: 404 });
  }

  await prisma.like.deleteMany({
    where: {
      userId: currentUser.id,
      postId: id,
    },
  });

  revalidatePath("/");
  revalidatePath(`/post/${id}`);
  revalidatePath(`/profile/${post.authorId}`);

  return NextResponse.json({ liked: false });
}
