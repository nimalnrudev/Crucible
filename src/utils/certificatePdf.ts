import { toAppFullUrl } from '../lib/routing.ts';
import type { VerificationCertificate } from '../types/curriculum.ts';

function sanitizeAscii(input: string): string {
  return input
    .replace(/[\u2014\u2013]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^\x20-\x7E]/g, ' ');
}

function pdfEsc(input: string): string {
  return sanitizeAscii(input).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars: number, maxLines = 2): string[] {
  const clean = sanitizeAscii(text).trim();
  if (clean.length <= maxChars) return [clean];
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length <= maxChars) {
      cur = next;
    } else {
      if (cur) lines.push(cur);
      cur = w;
      if (lines.length === maxLines - 1) break;
    }
  }
  const consumed = lines.join(' ').length + (lines.length ? 1 : 0);
  const remaining = clean.slice(consumed).trim();
  if (lines.length < maxLines) {
    const finalLine = remaining.length > maxChars ? `${remaining.slice(0, maxChars - 3)}...` : remaining || cur;
    if (finalLine && !lines.includes(finalLine)) lines.push(finalLine);
  }
  return lines.slice(0, maxLines);
}

function formatIssueDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(0, 10);
  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
    year: 'numeric',
  }).format(date);
}

/**
 * Generates a landscape US Letter verified completion PDF using built-in Type1 fonts
 * and exact xref byte offsets (no external dependencies or unsupported claims).
 */
export function generateCertificatePdfBytes(
  certificate: VerificationCertificate,
  options?: { recipientName?: string }
): Uint8Array {
  const name = (options?.recipientName || certificate.recipientName || 'Learner').trim();
  const issueDate = formatIssueDate(certificate.issuedAt || new Date().toISOString());
  const titleLines = wrapText(certificate.courseTitle, 56, 2);

  const scorePct = Math.max(0, Math.min(100, certificate.scorePct));
  const sha = certificate.signatureSha256 || '0'.repeat(64);
  const cmds: string[] = [];
  const push = (s: string) => cmds.push(s);
  const text = (font: 'F1' | 'F2' | 'F3' | 'F4', size: number, x: number, y: number, rgb: string, str: string) => {
    push(`BT /${font} ${size} Tf ${rgb} rg 1 0 0 1 ${x} ${y} Tm (${pdfEsc(str)}) Tj ET`);
  };
  const centeredText = (font: 'F1' | 'F2' | 'F3' | 'F4', size: number, y: number, rgb: string, str: string) => {
    const clean = sanitizeAscii(str);
    const averageWidth = font === 'F3' ? 0.6 : font === 'F2' ? 0.48 : 0.52;
    const estimatedWidth = clean.length * size * averageWidth;
    text(font, size, Math.max(42, (792 - estimatedWidth) / 2), y, rgb, clean);
  };
  const centeredTextAt = (font: 'F1' | 'F2' | 'F3' | 'F4', size: number, centerX: number, y: number, rgb: string, str: string) => {
    const clean = sanitizeAscii(str);
    const averageWidth = font === 'F3' ? 0.6 : font === 'F2' ? 0.48 : 0.52;
    const estimatedWidth = clean.length * size * averageWidth;
    text(font, size, centerX - estimatedWidth / 2, y, rgb, clean);
  };
  const rectFill = (x: number, y: number, w: number, h: number, rgb: string) => {
    push(`${rgb} rg ${x} ${y} ${w} ${h} re f`);
  };
  const rectStroke = (x: number, y: number, w: number, h: number, lineW: number, rgb: string) => {
    push(`${lineW} w ${rgb} RG ${x} ${y} ${w} ${h} re S`);
  };
  const line = (x1: number, y1: number, x2: number, y2: number, lineW: number, rgb: string) => {
    push(`${lineW} w ${rgb} RG ${x1} ${y1} m ${x2} ${y2} l S`);
  };

  rectFill(0, 0, 792, 612, '0.992 0.988 0.972');
  rectStroke(25, 25, 742, 562, 0.8, '0.718 0.631 0.463');
  rectStroke(32, 32, 728, 548, 0.35, '0.855 0.820 0.741');

  centeredText('F4', 13, 550, '0.141 0.122 0.086', 'CRUCIBLE');
  centeredText('F1', 8, 533, '0.475 0.439 0.369', 'MADE BY LEARNERS, FORGED IN THE CRUCIBLE');
  line(344, 516, 448, 516, 1.1, '0.690 0.455 0.157');

  centeredText('F2', 28, 485, '0.141 0.122 0.086', 'Certificate of Completion');
  centeredText('F1', 10.5, 452, '0.475 0.439 0.369', 'is awarded to');

  const nameLines = wrapText(name, 42, 2);
  const nameTopY = 417;
  nameLines.forEach((lineText, index) => {
    const size = name.length > 34 ? 29 : 34;
    centeredText('F2', size, nameTopY - index * 36, '0.141 0.122 0.086', lineText);
  });
  const recipientBottomY = nameTopY - (nameLines.length - 1) * 36;
  const handleY = recipientBottomY - 21;
  centeredText('F1', 9.5, handleY, '0.475 0.439 0.369', `@${certificate.recipientHandle}`);

  const statementY = recipientBottomY - 55;
  centeredText('F1', 10.5, statementY, '0.286 0.263 0.220', 'for passing the unaided monitored assessment for');
  const credentialTopY = statementY - 34;
  titleLines.forEach((lineText, index) => {
    centeredText('F2', 22, credentialTopY - index * 27, '0.141 0.122 0.086', lineText);
  });
  const trackY = credentialTopY - titleLines.length * 27 - 11;
  centeredText('F4', 8.5, trackY, '0.690 0.455 0.157', 'VERIFIED MONITORED PERFORMANCE (UNAIDED)');

  line(70, 210, 722, 210, 0.65, '0.855 0.820 0.741');
  const metrics = [
    { x: 151, label: 'ASSESSMENT SCORE', value: `${scorePct}%` },
    { x: 315, label: 'LESSONS COMPLETED', value: `${certificate.telemetry.lessonsCompleted} / 48` },
    { x: 478, label: 'PROJECTS BUILT', value: `${certificate.telemetry.projectsCompleted} / 3` },
    { x: 641, label: 'VERIFICATION', value: 'Unaided Exam' },
  ];
  for (const metric of metrics) {
    centeredTextAt('F2', 12, metric.x, 185, '0.141 0.122 0.086', metric.value);
    const estimatedWidth = metric.label.length * 7.2 * 0.52;
    text('F4', 7.2, metric.x - estimatedWidth / 2, 169, '0.475 0.439 0.369', metric.label);
  }
  line(233, 174, 233, 198, 0.5, '0.855 0.820 0.741');
  line(396, 174, 396, 198, 0.5, '0.855 0.820 0.741');
  line(559, 174, 559, 198, 0.5, '0.855 0.820 0.741');

  line(70, 151, 722, 151, 0.65, '0.855 0.820 0.741');
  text('F4', 7.2, 72, 132, '0.475 0.439 0.369', 'CERTIFICATE ID');
  text('F3', 8, 72, 117, '0.141 0.122 0.086', certificate.slug);
  text('F4', 7.2, 550, 132, '0.475 0.439 0.369', 'ISSUED');
  text('F1', 9, 550, 117, '0.141 0.122 0.086', issueDate);
  const verifyUrl =
    typeof window !== 'undefined'
      ? toAppFullUrl(`/verify/${encodeURIComponent(certificate.slug)}`)
      : `https://nimalnrudev.github.io/Crucible/verify/${encodeURIComponent(certificate.slug)}`;
  centeredText('F1', 8, 91, '0.286 0.263 0.220', `Verify at ${verifyUrl}`);
  centeredText('F3', 6.6, 71, '0.475 0.439 0.369', `SHA-256  ${sha}`);
  centeredText('F4', 7.2, 44, '0.690 0.455 0.157', 'CERTIFIES UNAIDED MONITORED PERFORMANCE ON CRUCIBLE');

  const streamContent = cmds.join('\n') + '\n';
  const enc = new TextEncoder();
  const streamBytesLen = enc.encode(streamContent).length;

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 792 612] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R /F4 7 0 R >> >> /Contents 8 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>\nendobj\n',
    '7 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `8 0 obj\n<< /Length ${streamBytesLen} >>\nstream\n${streamContent}endstream\nendobj\n`,
  ];

  const header = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
  const chunks: Uint8Array[] = [enc.encode(header)];
  let offset = chunks[0].length;
  const offsets: number[] = [0];

  for (const objStr of objects) {
    offsets.push(offset);
    const bytes = enc.encode(objStr);
    chunks.push(bytes);
    offset += bytes.length;
  }

  const xrefOffset = offset;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  chunks.push(enc.encode(xref + trailer));

  const totalLen = chunks.reduce((acc, c) => acc + c.length, 0);
  const out = new Uint8Array(totalLen);
  let pos = 0;
  for (const c of chunks) {
    out.set(c, pos);
    pos += c.length;
  }
  return out;
}

export function downloadCertificatePdf(
  certificate: VerificationCertificate,
  options?: { recipientName?: string }
): void {
  const bytes = generateCertificatePdfBytes(certificate, options);
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Crucible-Certificate-${certificate.slug}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
