import { NextResponse } from "next/server";
import { connectDB } from "@/app/lib/db";
import User from "@/app/models/User";
import bcrypt from "bcrypt";
import { signToken } from "@/app/lib/auth";

export async function POST(req: Request) {
    await connectDB();
    const { email, password } = await req.json();
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ email, password: hashed });
    const token = signToken(user._id.toString());
    const res = NextResponse.json({ success: true });
    res.headers.append("Set-Cookie", `token=${token}; HttpOnly; Path=/; Max-Age=${60 * 60 * 24 * 30}`);
    return res;
}
