import { NextResponse } from "next/server";
import Stripe from "stripe";
import { connectDB } from "@/app/lib/db";
import User from "@/app/models/User";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: "2022-11-15" });

export async function POST(req: Request) {
    await connectDB();
    const buf = await req.arrayBuffer();
    const raw = Buffer.from(buf);
    const sig = (req.headers.get("stripe-signature") || "");

    let event;
    try {
        event = stripe.webhooks.constructEvent(raw, sig, process.env.STRIPE_WEBHOOK_SECRET!);
    } catch (err) {
        return NextResponse.json({ error: "invalid_signature" }, { status: 400 });
    }

    // handle checkout.session.completed or invoice.payment_succeeded
    if (event.type === "checkout.session.completed") {
        const session = event.data.object as any;
        const userId = session.metadata?.userId;
        if (userId) {
            await User.findByIdAndUpdate(userId, { isPremium: true, adsEnabled: false });
        }
    }

    return NextResponse.json({ received: true });
}
