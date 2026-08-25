import { NextResponse } from "next/server";

import { fullName, getMentorById, getStudentById, groupLabel } from "@/data/program";
import {
  mentorFeedbackHtml,
  mentorFeedbackSubject,
  mentorFeedbackText,
  type MentorFeedbackEmail,
} from "@/lib/email-templates";
import { FEEDBACK_INBOX, isMailConfigured, sendMail } from "@/lib/mail";
import { collectAttachments } from "@/lib/uploads";

export const runtime = "nodejs";

interface MenteeCommentPayload {
  studentId: string;
  comment: string;
}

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

  /* ---- Mentor ---------------------------------------------------------- */
  const mentor = getMentorById(String(form.get("mentorId") ?? ""));
  if (!mentor) return fail("Please select your name from the mentor list.", 400);

  /* ---- Session date ---------------------------------------------------- */
  const sessionDate = String(form.get("sessionDate") ?? "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(sessionDate)) {
    return fail("Please choose a valid session date.", 400);
  }

  /* ---- Per-mentee feedback --------------------------------------------- */
  let parsed: MenteeCommentPayload[];
  try {
    parsed = JSON.parse(String(form.get("menteeFeedback") ?? "[]"));
    if (!Array.isArray(parsed)) throw new Error("not an array");
  } catch {
    return fail("The mentee feedback could not be read. Please try again.", 400);
  }

  if (parsed.length === 0) {
    return fail("Please select at least one mentee and add your feedback for them.", 400);
  }

  // Resolve names/emails from our own data rather than trusting the browser.
  const menteeFeedback: MentorFeedbackEmail["menteeFeedback"] = [];
  for (const entry of parsed) {
    const student = getStudentById(String(entry?.studentId ?? ""));
    if (!student) return fail("One of the selected mentees was not recognised.", 400);

    const comment = String(entry?.comment ?? "").trim();
    if (comment.length < 3) {
      return fail(`Please add your feedback for ${fullName(student)}.`, 400);
    }

    menteeFeedback.push({ name: fullName(student), email: student.email, comment });
  }

  /* ---- General session comment ----------------------------------------- */
  const generalComment = String(form.get("generalComment") ?? "").trim();
  if (generalComment.length < 3) {
    return fail("Please add a general comment about the session.", 400);
  }

  /* ---- Attachments ----------------------------------------------------- */
  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  const { attachments, error } = await collectAttachments(files);
  if (error) return fail(error, 400);

  /* ---- Send ------------------------------------------------------------ */
  const payload: MentorFeedbackEmail = {
    mentorName: mentor.name,
    groupLabel: groupLabel(mentor.groupId),
    sessionDate,
    menteeFeedback,
    generalComment,
    attachmentNames: attachments.map((a) => a.filename),
  };

  try {
    await sendMail({
      to: FEEDBACK_INBOX,
      replyTo: mentor.email || undefined,
      subject: mentorFeedbackSubject(payload),
      html: mentorFeedbackHtml(payload),
      text: mentorFeedbackText(payload),
      attachments,
    });
  } catch (err) {
    console.error("[mentor-feedback] send failed:", err);
    return fail("We could not send your report. Please check your connection and try again.", 502);
  }

  return NextResponse.json({
    ok: true,
    message: `Report delivered to ${FEEDBACK_INBOX}`,
    menteeCount: menteeFeedback.length,
    attachmentCount: attachments.length,
  });
}
