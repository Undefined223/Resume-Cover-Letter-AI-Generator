import { NextResponse } from "next/server";
import Stripe from "stripe";
import { connectDB } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: "2022-11-15" });

export async function POST(req: Request) {
    await connectDB();
    const user = await getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

    const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        mode: "subscription",
        line_items: [{
            price: process.env.STRIPE_PRICE_ID, // create a Price in Stripe dashboard
            quantity: 1
        }],
        success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/upgrade/success`,
        cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/upgrade/cancel`,
        metadata: { userId: user._id.toString() }
    });

    return NextResponse.json({ url: session.url });
}
