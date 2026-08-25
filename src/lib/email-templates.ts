import { PROGRAM } from "@/data/program";
import { formatLongDate } from "@/lib/utils";

const BRAND = "#f9601a";
const INK = "#131c30";
const MUTED = "#5b6880";
const BORDER = "#e4e8f0";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Preserves the line breaks a person typed into a textarea. */
function paragraphs(value: string) {
  return escapeHtml(value.trim()).replace(/\r?\n/g, "<br />");
}

function shell(title: string, accent: string, body: string) {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:24px 12px;background:#f4f6fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${INK};">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid ${BORDER};">
      <tr>
        <td style="background:${INK};padding:24px 28px;">
          <div style="font-size:11px;letter-spacing:1.6px;text-transform:uppercase;color:${accent};font-weight:700;">
            ${escapeHtml(PROGRAM.name)}
          </div>
          <div style="font-size:21px;font-weight:700;color:#ffffff;margin-top:6px;">${escapeHtml(title)}</div>
          <div style="font-size:12px;color:#9dadcc;margin-top:8px;">
            Sponsored by ${escapeHtml(PROGRAM.sponsor)} &nbsp;•&nbsp; Facilitated by ${escapeHtml(PROGRAM.facilitator)}
          </div>
        </td>
      </tr>
      <tr><td style="height:4px;background:${accent};"></td></tr>
      <tr><td style="padding:28px;">${body}</td></tr>
      <tr>
        <td style="padding:18px 28px;background:#f8fafc;border-top:1px solid ${BORDER};font-size:11px;color:${MUTED};">
          Sent automatically from the Mentors Feedback Channel.
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function metaTable(rows: Array<[string, string]>) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin-bottom:24px;">
    ${rows
      .map(
        ([label, value]) => `<tr>
          <td style="padding:7px 0;font-size:12px;color:${MUTED};width:150px;vertical-align:top;">${escapeHtml(label)}</td>
          <td style="padding:7px 0;font-size:14px;font-weight:600;color:${INK};">${escapeHtml(value)}</td>
        </tr>`,
      )
      .join("")}
  </table>`;
}

function sectionHeading(text: string, accent: string) {
  return `<div style="font-size:12px;letter-spacing:1.2px;text-transform:uppercase;font-weight:700;color:${accent};margin:26px 0 12px;padding-bottom:8px;border-bottom:1px solid ${BORDER};">${escapeHtml(text)}</div>`;
}

function attachmentsBlock(filenames: string[], accent: string) {
  if (filenames.length === 0) return "";
  return (
    sectionHeading(`Attached resources (${filenames.length})`, accent) +
    `<ul style="margin:0;padding-left:18px;font-size:14px;line-height:1.9;color:${INK};">
      ${filenames.map((name) => `<li>${escapeHtml(name)}</li>`).join("")}
    </ul>
    <p style="font-size:12px;color:${MUTED};margin-top:10px;">These files are attached to this email.</p>`
  );
}

/* ==========================================================================
 * MENTOR  ->  SHAMZBRIDGE CONSULT
 * ========================================================================== */
export interface MentorFeedbackEmail {
  mentorName: string;
  groupLabel: string;
  sessionDate: string;
  menteeFeedback: Array<{ name: string; email: string; comment: string }>;
  generalComment: string;
  attachmentNames: string[];
}

export function mentorFeedbackSubject(data: MentorFeedbackEmail) {
  return `Mentor Report — ${data.mentorName} (${data.groupLabel}) — ${formatLongDate(data.sessionDate)}`;
}

export function mentorFeedbackHtml(data: MentorFeedbackEmail) {
  const menteeCards = data.menteeFeedback
    .map(
      (mentee) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:12px;border:1px solid ${BORDER};border-radius:10px;border-left:3px solid ${BRAND};">
        <tr><td style="padding:14px 16px;">
          <div style="font-size:15px;font-weight:700;color:${INK};">${escapeHtml(mentee.name)}</div>
          <div style="font-size:12px;color:${MUTED};margin-top:2px;">${escapeHtml(mentee.email || "no email on file")}</div>
          <div style="font-size:14px;line-height:1.65;color:#26324a;margin-top:10px;">${paragraphs(mentee.comment)}</div>
        </td></tr>
      </table>`,
    )
    .join("");

  const body = `
    ${metaTable([
      ["Mentor", data.mentorName],
      ["Group", data.groupLabel],
      ["Session date", formatLongDate(data.sessionDate)],
      ["Mentees covered", String(data.menteeFeedback.length)],
    ])}
    ${sectionHeading(`Individual mentee feedback (${data.menteeFeedback.length})`, BRAND)}
    ${menteeCards || `<p style="font-size:14px;color:${MUTED};">No individual mentee feedback was submitted.</p>`}
    ${sectionHeading("General session comment", BRAND)}
    <div style="font-size:14px;line-height:1.7;color:#26324a;background:#f8fafc;border:1px solid ${BORDER};border-radius:10px;padding:16px;">
      ${paragraphs(data.generalComment)}
    </div>
    ${attachmentsBlock(data.attachmentNames, BRAND)}
  `;

  return shell("Weekly Mentor Session Report", BRAND, body);
}

export function mentorFeedbackText(data: MentorFeedbackEmail) {
  const lines = [
    "WEEKLY MENTOR SESSION REPORT",
    `Programme: ${PROGRAM.name}`,
    `Mentor: ${data.mentorName}`,
    `Group: ${data.groupLabel}`,
    `Session date: ${formatLongDate(data.sessionDate)}`,
    "",
    `INDIVIDUAL MENTEE FEEDBACK (${data.menteeFeedback.length})`,
    ...data.menteeFeedback.flatMap((mentee) => [
      "",
      `- ${mentee.name} <${mentee.email || "no email on file"}>`,
      `  ${mentee.comment.replace(/\r?\n/g, "\n  ")}`,
    ]),
    "",
    "GENERAL SESSION COMMENT",
    data.generalComment,
  ];

  if (data.attachmentNames.length > 0) {
    lines.push("", `ATTACHED RESOURCES (${data.attachmentNames.length})`, ...data.attachmentNames.map((n) => `- ${n}`));
  }

  return lines.join("\n");
}

/* ==========================================================================
 * MENTEE  ->  THEIR ASSIGNED MENTOR
 * ========================================================================== */
export interface MenteeMessageEmail {
  studentName: string;
  studentEmail: string;
  groupLabel: string;
  mentorName: string;
  message: string;
  attachmentNames: string[];
}

export function menteeMessageSubject(data: MenteeMessageEmail) {
  return `Message from ${data.studentName} (${data.groupLabel}) — ${PROGRAM.name}`;
}

export function menteeMessageHtml(data: MenteeMessageEmail) {
  const accent = "#0b8d87";
  const body = `
    <p style="font-size:14px;color:${MUTED};margin:0 0 20px;">Hello ${escapeHtml(data.mentorName)}, one of your mentees has sent you a message.</p>
    ${metaTable([
      ["From", data.studentName],
      ["Email", data.studentEmail || "No email on file"],
      ["Group", data.groupLabel],
      ["Sent", formatLongDate(new Date().toISOString().slice(0, 10))],
    ])}
    ${sectionHeading("Their message", accent)}
    <div style="font-size:15px;line-height:1.75;color:#26324a;background:#f8fafc;border:1px solid ${BORDER};border-left:3px solid ${accent};border-radius:10px;padding:18px;">
      ${paragraphs(data.message)}
    </div>
    ${attachmentsBlock(data.attachmentNames, accent)}
    ${
      data.studentEmail
        ? `<p style="font-size:13px;color:${MUTED};margin-top:24px;">Reply to this email to respond directly to ${escapeHtml(data.studentName)}.</p>`
        : ""
    }
  `;

  return shell("A Message From Your Mentee", accent, body);
}

export function menteeMessageText(data: MenteeMessageEmail) {
  const lines = [
    "A MESSAGE FROM YOUR MENTEE",
    `Programme: ${PROGRAM.name}`,
    `From: ${data.studentName} <${data.studentEmail || "no email on file"}>`,
    `Group: ${data.groupLabel}`,
    `Mentor: ${data.mentorName}`,
    "",
    "MESSAGE",
    data.message,
  ];

  if (data.attachmentNames.length > 0) {
    lines.push("", `ATTACHED FILES (${data.attachmentNames.length})`, ...data.attachmentNames.map((n) => `- ${n}`));
  }

  return lines.join("\n");
}
