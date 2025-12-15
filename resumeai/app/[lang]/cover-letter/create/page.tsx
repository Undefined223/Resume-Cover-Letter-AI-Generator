import CoverLetterWizard from "@/app/components/CoverLetter/CoverLetterWizard";

export default function Page() {
    return (
        <main className="max-w-4xl mx-auto px-4 py-10">
            <h1 className="text-3xl font-bold mb-6">Create Cover Letter</h1>
            <CoverLetterWizard />
        </main>
    );
}
