export const SUPPORTED_RESUME_FORMATS = ['.txt', '.md', '.text'];
export const UNSUPPORTED_FORMATS = ['.pdf', '.doc', '.docx'];

export function getFileExtension(filename: string): string {
  return (filename.split('.').pop() || '').toLowerCase().startsWith('.') 
    ? '.' + filename.split('.').pop()?.toLowerCase() 
    : '.' + filename.split('.').pop()?.toLowerCase();
}

export function isTextFile(file: File): boolean {
  const ext = '.' + file.name.split('.').pop()?.toLowerCase();
  return SUPPORTED_RESUME_FORMATS.includes(ext) || file.type.startsWith('text/');
}

export function isPdfFile(file: File): boolean {
  return file.name.endsWith('.pdf') || file.type === 'application/pdf';
}
