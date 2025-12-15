import ResumeWizard from "@/app/components/Resume/ResumeWizard";

export default function ResumePage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Build Your Resume</h1>
        <p className="text-gray-600 mb-8">Follow our simple steps to create a professional resume</p>
        <ResumeWizard />
      </div>
    </main>
  );
}
