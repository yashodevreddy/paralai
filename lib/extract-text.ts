import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";

export async function extractText(
  buffer: Buffer,
  extension: string
): Promise<string> {
  const ext = extension.toLowerCase().replace(".", "");

  if (ext === "docx") {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  if (ext === "pdf") {
    const parser = new PDFParse({ data: new Uint8Array(buffer) });
    const result = await parser.getText();
    await parser.destroy();
    return result.text;
  }

  throw new Error(`Unsupported file type: .${ext}. Only PDF and DOCX are supported.`);
}
