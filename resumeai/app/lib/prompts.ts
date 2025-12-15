export function resumePrompt(data: any) {
    return `
You are a professional resume writer.

Create an ATS-friendly resume.
User Data:
${JSON.stringify(data, null, 2)}

Format cleanly with clear sections.
  `;
}

export function coverLetterPrompt(data: any) {
    return `
Write a professional cover letter.

Job Description:
${data.jobDescription}

User Details:
${JSON.stringify(data.user, null, 2)}

Tone: confident, concise.
  `;
}
