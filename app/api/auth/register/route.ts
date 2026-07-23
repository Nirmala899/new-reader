import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const body = await request.json();
  const { name, email, password, role } = body as {
    name?: string;
    email?: string;
    password?: string;
    role?: "READER" | "AUTHOR";
  };
  const normalizedName = name?.trim() || null;
  const normalizedEmail = email?.trim().toLowerCase();
  const normalizedPassword = password?.trim();
  const normalizedRole = role === "AUTHOR" ? "AUTHOR" : "READER";

  if (!normalizedEmail || !normalizedPassword) {
    return new NextResponse("Missing email or password", { status: 400 });
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existingUser) {
    return new NextResponse("Email already in use", { status: 409 });
  }

  const hashedPassword = await bcrypt.hash(normalizedPassword, 10);

  const user = await prisma.user.create({
    data: {
      name: normalizedName,
      email: normalizedEmail,
      password: hashedPassword,
      role: normalizedRole,
    },
  });

  await createSession(user.id);

  return NextResponse.json(
    {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
    { status: 201 }
  );
}
