import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const body = await request.json();
  const { email, password } = body as {
    email?: string;
    password?: string;
  };
  const normalizedEmail = email?.trim().toLowerCase();
  const normalizedPassword = password?.trim();

  if (!normalizedEmail || !normalizedPassword) {
    return new NextResponse("Missing email or password", { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (!user) {
    return new NextResponse("Invalid credentials", { status: 401 });
  }

  const isValidPassword = await bcrypt.compare(normalizedPassword, user.password);

  if (!isValidPassword) {
    return new NextResponse("Invalid credentials", { status: 401 });
  }

  await createSession(user.id);

  return NextResponse.json({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });
}
