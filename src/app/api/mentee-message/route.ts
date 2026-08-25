import { NextResponse } from "next/server";

import {
  fullName,
  getMentorForStudent,
  getStudentById,
  groupLabel,
  isMentorContactable,
} from "@/data/program";
import {
  menteeMessageHtml,
  menteeMessageSubject,
  menteeMessageText,
  type MenteeMessageEmail,
} from "@/lib/email-templates";
import { isMailConfigured, sendMail } from "@/lib/mail";
import { collectAttachments } from "@/lib/uploads";

export const runtime = "nodejs";

const fail = (message: string, status: number) =>
  NextResponse.json({ ok: false, message }, { status });

export async function POST(request: Request) {
  if (!isMailConfigured()) {
    return fail(
      "Email delivery is not configured yet. Add SMTP_USER and SMTP_PASS to .env.local.",
      503,
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail("We could not read your submission. Please try again.", 400);
  }

  /* ---- Who is sending? -------------------------------------------------- */
  const student = getStudentById(String(form.get("studentId") ?? ""));
  if (!student) return fail("Please find and select your name from the list.", 400);

  /* ---- Who does it go to? ----------------------------------------------- */
  const mentor = getMentorForStudent(student);
  if (!mentor) {
    return fail(
      "You have not been assigned to a mentorship group yet, so we cannot route your message. Please contact Shamzbridge Consult.",
      409,
    );
  }
  if (!isMentorContactable(mentor)) {
    return fail(
      `${mentor.name}'s email address has not been added yet, so your message cannot be delivered. Please contact Shamzbridge Consult.`,
      409,
    );
  }

  /* ---- The message ------------------------------------------------------ */
  const message = String(form.get("message") ?? "").trim();
  if (message.length < 3) {
    return fail("Please type your question or comment before sending.", 400);
  }

  /* ---- Attachments ------------------------------------------------------ */
  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  const { attachments, error } = await collectAttachments(files);
  if (error) return fail(error, 400);

  /* ---- Send ------------------------------------------------------------- */
  const payload: MenteeMessageEmail = {
    studentName: fullName(student),
    studentEmail: student.email,
    groupLabel: groupLabel(student.groupId),
    mentorName: mentor.name,
    message,
    attachmentNames: attachments.map((a) => a.filename),
  };

  try {
    await sendMail({
      to: mentor.email,
      // So the mentor can simply hit reply and reach the mentee.
      replyTo: student.email || undefined,
      subject: menteeMessageSubject(payload),
      html: menteeMessageHtml(payload),
      text: menteeMessageText(payload),
      attachments,
    });
  } catch (err) {
    console.error("[mentee-message] send failed:", err);
    return fail("We could not send your message. Please check your connection and try again.", 502);
  }

  return NextResponse.json({
    ok: true,
    message: `Message delivered to ${mentor.name}`,
    mentorName: mentor.name,
    attachmentCount: attachments.length,
  });
}
