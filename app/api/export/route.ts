import { NextRequest, NextResponse } from "next/server";
import { getDocument } from "@/lib/storage";
import {
  Document as DocxDocument,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  HeadingLevel,
  convertInchesToTwip,
} from "docx";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const PDFDocument = require("pdfkit") as typeof import("pdfkit");
/** Strip the AI footer line from exported text */
function stripAiFooter(text: string): string {
  return text.replace(/\n*"?AI-generated draft[^"]*"?\s*$/i, "").trim();
}

// --- Shared helpers ---

function stripBold(text: string): string {
  return text.replace(/\*\*/g, "");
}

function stripMarkdownPrefix(line: string): string {
  return line.replace(/^#{1,3}\s+/, "");
}

function isHorizontalRule(line: string): boolean {
  const t = line.trim();
  return /^-{3,}$/.test(t) || /^\*{3,}$/.test(t) || /^_{3,}$/.test(t);
}

function isHeading(line: string): "title" | "h1" | "h2" | false {
  const trimmed = line.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("### ")) return "h2";
  if (trimmed.startsWith("## ")) return "h1";
  if (trimmed.startsWith("# ")) return "title";
  // ALLCAPS lines — at least 4 alpha chars
  if (trimmed.length >= 4 && trimmed === trimmed.toUpperCase() && /[A-Z]{4}/.test(trimmed)) {
    return "h1";
  }
  if (/^(ARTICLE|CLAUSE|SECTION)\s+\d+/i.test(trimmed)) return "h1";
  if (/^\d+\.\s+[A-Z]/.test(trimmed) && trimmed.length < 80) return "h2";
  return false;
}

function isSubClause(line: string): boolean {
  const t = line.trim();
  return /^[a-z]\.\s/.test(t) || /^\([a-z]+\)\s/.test(t) || /^\([ivx]+\)\s/.test(t);
}

function splitIntoBoldParts(text: string): Array<{ text: string; bold: boolean }> {
  const parts = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return parts.map((p) => {
    if (p.startsWith("**") && p.endsWith("**")) {
      return { text: p.replace(/\*\*/g, ""), bold: true };
    }
    return { text: p, bold: false };
  });
}

// --- DOCX builder ---

function buildDocxParagraphs(text: string): Paragraph[] {
  const lines = text.split("\n");
  const paragraphs: Paragraph[] = [];

  for (const line of lines) {
    if (isHorizontalRule(line)) {
      paragraphs.push(new Paragraph({ spacing: { after: 80 } }));
      continue;
    }

    if (!line.trim()) {
      paragraphs.push(new Paragraph({ spacing: { after: 80 } }));
      continue;
    }

    const heading = isHeading(line);
    const cleanLine = stripBold(stripMarkdownPrefix(line.trim()));

    if (heading === "title") {
      paragraphs.push(
        new Paragraph({
          children: [new TextRun({ text: cleanLine, bold: true, size: 32, font: "Times New Roman" })],
          heading: HeadingLevel.TITLE,
          alignment: AlignmentType.CENTER,
          spacing: { after: 240, before: 240 },
        })
      );
    } else if (heading === "h1") {
      paragraphs.push(
        new Paragraph({
          children: [new TextRun({ text: cleanLine, bold: true, size: 26, font: "Times New Roman" })],
          heading: HeadingLevel.HEADING_1,
          spacing: { after: 160, before: 320 },
        })
      );
    } else if (heading === "h2") {
      paragraphs.push(
        new Paragraph({
          children: [new TextRun({ text: cleanLine, bold: true, size: 24, font: "Times New Roman" })],
          heading: HeadingLevel.HEADING_2,
          spacing: { after: 120, before: 240 },
        })
      );
    } else if (isSubClause(line)) {
      const runs = splitIntoBoldParts(line.trim()).map(
        (p) => new TextRun({ text: p.text, bold: p.bold, size: 22, font: "Times New Roman" })
      );
      paragraphs.push(
        new Paragraph({
          children: runs,
          indent: { left: convertInchesToTwip(0.5) },
          spacing: { after: 80, line: 300 },
        })
      );
    } else {
      const runs = splitIntoBoldParts(line.trim()).map(
        (p) => new TextRun({ text: p.text, bold: p.bold, size: 22, font: "Times New Roman" })
      );
      paragraphs.push(
        new Paragraph({ children: runs, spacing: { after: 100, line: 300 } })
      );
    }
  }

  return paragraphs;
}

// --- PDF builder ---

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function renderPdfLine(pdfDoc: any, text: string, indent: number) {
  const leftMargin = pdfDoc.page.margins.left;
  const rightMargin = pdfDoc.page.margins.right;
  const usableWidth = pdfDoc.page.width - leftMargin - rightMargin - indent;
  const parts = splitIntoBoldParts(text);

  if (parts.length === 1 && !parts[0].bold) {
    // Simple line — no bold
    pdfDoc.font("Times-Roman").fontSize(11).text(parts[0].text, leftMargin + indent, undefined, {
      width: usableWidth,
      lineGap: 3,
    });
    return;
  }

  // Multi-part with inline bold
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    const isLast = i === parts.length - 1;
    pdfDoc.font(part.bold ? "Times-Bold" : "Times-Roman").fontSize(11);

    if (i === 0) {
      pdfDoc.text(part.text, leftMargin + indent, undefined, {
        width: usableWidth,
        lineGap: 3,
        continued: !isLast,
      });
    } else {
      pdfDoc.text(part.text, { continued: !isLast });
    }
  }
}

export async function POST(request: NextRequest) {
  try {
    const { documentId, format } = await request.json();

    if (!documentId || !format) {
      return NextResponse.json({ error: "documentId and format are required" }, { status: 400 });
    }

    const doc = getDocument(documentId);
    if (!doc) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    const safeName = doc.fileName.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_\- ]/g, "") || "document";
    const exportText = stripAiFooter(doc.currentText);

    if (format === "docx") {
      const bodyParagraphs = buildDocxParagraphs(exportText);

      const docxFile = new DocxDocument({
        styles: {
          default: {
            document: {
              run: { font: "Times New Roman", size: 22 },
              paragraph: { spacing: { line: 300 } },
            },
          },
        },
        sections: [
          {
            properties: {
              page: {
                margin: {
                  top: convertInchesToTwip(1),
                  right: convertInchesToTwip(1),
                  bottom: convertInchesToTwip(1),
                  left: convertInchesToTwip(1.25),
                },
              },
            },
            children: bodyParagraphs,
          },
        ],
      });

      const buffer = await Packer.toBuffer(docxFile);
      const uint8 = new Uint8Array(buffer);

      return new NextResponse(uint8, {
        headers: {
          "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "Content-Disposition": `attachment; filename="${safeName}.docx"`,
        },
      });
    } else if (format === "pdf") {
      const pdfDoc = new PDFDocument({
        size: "A4",
        margins: { top: 72, bottom: 72, left: 72, right: 72 },
      });

      const chunks: Buffer[] = [];
      pdfDoc.on("data", (chunk: Buffer) => chunks.push(chunk));
      const pdfReady = new Promise<Buffer>((resolve) => {
        pdfDoc.on("end", () => resolve(Buffer.concat(chunks)));
      });

      // Render body
      const lines = exportText.split("\n");
      for (const line of lines) {
        const trimmed = line.trim();

        if (isHorizontalRule(line)) {
          pdfDoc.moveDown(0.3);
          continue;
        }

        if (!trimmed) {
          pdfDoc.moveDown(0.4);
          continue;
        }

        const heading = isHeading(line);
        const cleanLine = stripBold(stripMarkdownPrefix(trimmed));

        if (heading === "title") {
          pdfDoc.moveDown(0.3);
          pdfDoc.font("Times-Bold").fontSize(14).text(cleanLine, pdfDoc.page.margins.left, undefined, {
            width: pdfDoc.page.width - pdfDoc.page.margins.left - pdfDoc.page.margins.right,
            align: "center",
          });
          pdfDoc.moveDown(0.3);
        } else if (heading === "h1") {
          pdfDoc.moveDown(0.4);
          pdfDoc.font("Times-Bold").fontSize(12).text(cleanLine, pdfDoc.page.margins.left, undefined, {
            width: pdfDoc.page.width - pdfDoc.page.margins.left - pdfDoc.page.margins.right,
          });
          pdfDoc.moveDown(0.15);
        } else if (heading === "h2") {
          pdfDoc.moveDown(0.3);
          pdfDoc.font("Times-Bold").fontSize(11).text(cleanLine, pdfDoc.page.margins.left, undefined, {
            width: pdfDoc.page.width - pdfDoc.page.margins.left - pdfDoc.page.margins.right,
          });
          pdfDoc.moveDown(0.1);
        } else if (isSubClause(line)) {
          renderPdfLine(pdfDoc, trimmed, 28);
        } else {
          renderPdfLine(pdfDoc, trimmed, 0);
        }
      }

      pdfDoc.end();

      const pdfBuffer = await pdfReady;
      const uint8Pdf = new Uint8Array(pdfBuffer);

      return new NextResponse(uint8Pdf, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${safeName}.pdf"`,
        },
      });
    }

    return NextResponse.json({ error: "Format must be 'docx' or 'pdf'" }, { status: 400 });
  } catch (error) {
    console.error("Export error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Export failed" },
      { status: 500 }
    );
  }
}
