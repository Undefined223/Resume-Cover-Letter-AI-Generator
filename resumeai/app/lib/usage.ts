import User from "@/app/models/User";

export async function checkDailyLimit(userId: string) {
    const user = await User.findById(userId);
    const now = new Date();
    const last = new Date(user.lastReset);

    const isNewDay =
        now.getUTCDate() !== last.getUTCDate() ||
        now.getUTCMonth() !== last.getUTCMonth() ||
        now.getUTCFullYear() !== last.getUTCFullYear();

    if (isNewDay) {
        user.dailyGenerations = 0;
        user.lastReset = now;
        await user.save();
    }

    if (user.isPremium) return { allowed: true };
    if (user.dailyGenerations >= 4) return { allowed: false };

    return { allowed: true };
}

export async function incrementUsage(userId: string) {
    const user = await User.findById(userId);
    user.dailyGenerations += 1;
    await user.save();
}
