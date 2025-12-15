import FeatureGrid from "../components/Landing/FeatureGrid";
import HeroSection from "../components/Landing/HeroSection";

export default async function LandingPage({
    params
}: {
    params: Promise<{ locale: string }>;
}) {

    return (
        <main>
            <HeroSection />
            <FeatureGrid />
        </main>
    );
}