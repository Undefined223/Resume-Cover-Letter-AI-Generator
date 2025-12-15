import jwt from "jsonwebtoken";
import { NextRequest } from "next/server";
import User from "@/app/models/User";
import { connectDB } from "@/app/lib/db";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";
const JWT_EXPIRES_IN = "30d";

export function signToken(userId: string) {
    return jwt.sign({ sub: userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export async function getUserFromRequest(req: Request | NextRequest) {
    await connectDB();
    const cookie = (req as any).headers?.get?.("cookie") || "";
    const match = cookie.match(/(?:^|; )token=([^;]+)/);
    if (!match) return null;
    try {
        const payload: any = jwt.verify(match[1], JWT_SECRET);
        const user = await User.findById(payload.sub);
        return user;
    } catch (e) {
        return null;
    }
}
