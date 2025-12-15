import Footer from "../components/Layout/Footer";
import Header from "../components/Layout/Header";
import ThemeProviderWrapper from "../components/ThemeWrapper";

export default function LocaleLayout({ children }: { children: React.ReactNode }) {
    return (
        <ThemeProviderWrapper>
            <Header />
            {children}
            <Footer />
        </ThemeProviderWrapper>
    );
}
