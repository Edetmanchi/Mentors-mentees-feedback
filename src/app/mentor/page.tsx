"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CircleCheckBig,
  ClipboardList,
  LoaderCircle,
  Send,
  UserRound,
  Users,
} from "lucide-react";

import { FileDropzone } from "@/components/FileDropzone";
import { MenteeMultiSelect } from "@/components/MenteeMultiSelect";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { StatusMessage } from "@/components/StatusMessage";
import { Stepper, type StepDefinition } from "@/components/Stepper";
import {
  MENTORS,
  PROGRAM,
  STUDENTS,
  fullName,
  getMentorById,
  groupLabel,
} from "@/data/program";
import { cn, formatLongDate, initials, todayIso } from "@/lib/utils";

const STEPS: StepDefinition[] = [
  { title: "Session details", hint: "Who you are and when you met" },
  { title: "Your mentees", hint: "Select everyone covered this week" },
  { title: "Individual feedback", hint: "A comment for each mentee" },
  { title: "Session summary", hint: "General notes and resources" },
  { title: "Review & submit", hint: "Check it over, then send" },
];

type Status = "idle" | "submitting" | "error" | "success";

export default function MentorPage() {
  const [step, setStep] = useState(0);
  const [mentorId, setMentorId] = useState("");
  const [sessionDate, setSessionDate] = useState(todayIso());
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [comments, setComments] = useState<Record<string, string>>({});
  const [generalComment, setGeneralComment] = useState("");
  const [files, setFiles] = useState<File[]>([]);

  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [showErrors, setShowErrors] = useState(false);

  const topRef = useRef<HTMLDivElement>(null);
  const mentor = getMentorById(mentorId);

  const selectedStudents = useMemo(
    () => selectedIds.map((id) => STUDENTS.find((s) => s.id === id)).filter((s) => s !== undefined),
    [selectedIds],
  );

  const commentedCount = selectedStudents.filter(
    (s) => (comments[s.id] ?? "").trim().length >= 3,
  ).length;

  const missingComments = selectedStudents.filter(
    (s) => (comments[s.id] ?? "").trim().length < 3,
  );

  /* ---------- Step gating ---------- */
  const stepIssue = ((): string | null => {
    if (step === 0) {
      if (!mentorId) return "Please select your name to continue.";
      if (!sessionDate) return "Please choose the date of the session.";
    }
    if (step === 1 && selectedIds.length === 0) {
      return "Select at least one mentee that you met with or discussed.";
    }
    if (step === 2 && missingComments.length > 0) {
      return `Please add feedback for ${missingComments.map((s) => fullName(s)).join(", ")}.`;
    }
    if (step === 3 && generalComment.trim().length < 3) {
      return "Please add a general comment about the session.";
    }
    return null;
  })();

  useEffect(() => {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step]);

  function goNext() {
    if (stepIssue) {
      setShowErrors(true);
      return;
    }
    setShowErrors(false);
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function goBack() {
    setShowErrors(false);
    setStep((s) => Math.max(s - 1, 0));
  }

  /* ---------- Submit ---------- */
  async function handleSubmit() {
    if (!mentor) return;
    setStatus("submitting");
    setMessage("");

    const body = new FormData();
    body.append("mentorId", mentor.id);
    body.append("sessionDate", sessionDate);
    body.append("generalComment", generalComment.trim());
    body.append(
      "menteeFeedback",
      JSON.stringify(
        selectedStudents.map((s) => ({ studentId: s.id, comment: (comments[s.id] ?? "").trim() })),
      ),
    );
    files.forEach((file) => body.append("files", file));

    try {
      const response = await fetch("/api/mentor-feedback", { method: "POST", body });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        setStatus("error");
        setMessage(result?.message ?? "Something went wrong. Please try again.");
        return;
      }

      setStatus("success");
    } catch {
      setStatus("error");
      setMessage("We could not reach the server. Check your internet connection and try again.");
    }
  }

  function resetForm() {
    setStep(0);
    setSelectedIds([]);
    setComments({});
    setGeneralComment("");
    setFiles([]);
    setSessionDate(todayIso());
    setStatus("idle");
    setMessage("");
    setShowErrors(false);
  }

  /* ======================================================================
   * SUCCESS SCREEN
   * ==================================================================== */
  if (status === "success") {
    return (
      <>
        <SiteHeader showBack />
        <main className="flex flex-1 items-center justify-center bg-ink-50 px-4 py-16">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-lg rounded-3xl border border-ink-100 bg-white p-8 text-center shadow-xl sm:p-10"
          >
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-green-100">
              <CircleCheckBig className="size-8 text-green-600" aria-hidden />
            </span>
            <h1 className="mt-6 font-[family-name:var(--font-display)] text-2xl font-bold text-ink-900">
              Report submitted
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-ink-600">
              Thank you, {mentor?.name}. Your feedback on{" "}
              <strong className="text-ink-900">
                {selectedStudents.length} mentee{selectedStudents.length === 1 ? "" : "s"}
              </strong>{" "}
              from {formatLongDate(sessionDate)} has been delivered to{" "}
              <strong className="text-ink-900">{PROGRAM.feedbackInbox}</strong>.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600"
              >
                Submit another report
              </button>
              <Link
                href="/"
                className="rounded-xl border border-ink-200 px-5 py-3 text-sm font-semibold text-ink-700 transition hover:bg-ink-50"
              >
                Back to home
              </Link>
            </div>
          </motion.div>
        </main>
        <SiteFooter />
      </>
    );
  }

  /* ======================================================================
   * FORM
   * ==================================================================== */
  return (
    <>
      <SiteHeader showBack />

      <main className="flex-1 bg-ink-50">
        {/* ---------- Page banner ---------- */}
        <div className="relative overflow-hidden bg-ink-950 pb-16 pt-10 sm:pb-20">
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <div className="grid-texture absolute inset-0 opacity-60" />
            <div className="absolute -right-20 -top-24 size-80 rounded-full bg-brand-600/30 blur-[90px]" />
          </div>

          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-400/30 bg-brand-500/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-300">
              <ClipboardList className="size-3.5" aria-hidden />
              Mentor
            </span>
            <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Weekly session report
            </h1>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-ink-300 sm:text-base">
              Tell us how your group is progressing. This report goes directly to{" "}
              {PROGRAM.facilitator}.
            </p>
          </div>
        </div>

        {/* ---------- Body ---------- */}
        <div ref={topRef} className="mx-auto -mt-10 max-w-6xl px-4 pb-20 sm:px-6">
          <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
            {/* Stepper */}
            <aside className="rounded-2xl border border-ink-100 bg-white p-5 shadow-sm lg:sticky lg:top-24 lg:self-start lg:p-6">
              <Stepper steps={STEPS} current={step} onSelect={setStep} />
            </aside>

            {/* Step panel */}
            <section className="rounded-2xl border border-ink-100 bg-white p-5 shadow-sm sm:p-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.2 }}
                >
                  {/* ============ STEP 0 — SESSION DETAILS ============ */}
                  {step === 0 && (
                    <div>
                      <StepHeading
                        title="Session details"
                        description="Select your name and the date this mentorship session took place."
                      />

                      <fieldset className="mt-7">
                        <legend className="flex items-center gap-2 text-sm font-semibold text-ink-900">
                          <UserRound className="size-4 text-brand-500" aria-hidden />
                          Which mentor are you?
                        </legend>
                        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                          {MENTORS.map((option) => {
                            const isActive = option.id === mentorId;
                            return (
                              <button
                                key={option.id}
                                type="button"
                                onClick={() => setMentorId(option.id)}
                                aria-pressed={isActive}
                                className={cn(
                                  "flex items-center gap-3 rounded-xl border p-3.5 text-left transition",
                                  isActive
                                    ? "border-brand-500 bg-brand-50 ring-4 ring-brand-100"
                                    : "border-ink-200 bg-white hover:border-brand-300 hover:bg-brand-50/40",
                                )}
                              >
                                <span
                                  className={cn(
                                    "grid size-10 shrink-0 place-items-center rounded-full text-xs font-bold transition",
                                    isActive ? "bg-brand-500 text-white" : "bg-ink-100 text-ink-500",
                                  )}
                                >
                                  {option.name
                                    .split(" ")
                                    .map((part) => part.charAt(0))
                                    .slice(0, 2)
                                    .join("")
                                    .toUpperCase()}
                                </span>
                                <span className="min-w-0">
                                  <span className="block truncate text-sm font-semibold text-ink-900">
                                    {option.name}
                                  </span>
                                  <span className="block text-xs text-ink-500">
                                    {groupLabel(option.groupId)}
                                  </span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </fieldset>

                      <div className="mt-7">
                        <label
                          htmlFor="sessionDate"
                          className="flex items-center gap-2 text-sm font-semibold text-ink-900"
                        >
                          <CalendarDays className="size-4 text-brand-500" aria-hidden />
                          Date of the session
                        </label>
                        <input
                          id="sessionDate"
                          type="date"
                          value={sessionDate}
                          max={todayIso()}
                          onChange={(event) => setSessionDate(event.target.value)}
                          className="mt-3 w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-sm text-ink-900 shadow-sm outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100 sm:max-w-xs"
                        />
                        {sessionDate && (
                          <p className="mt-2 text-xs text-ink-500">{formatLongDate(sessionDate)}</p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* ============ STEP 1 — MENTEES ============ */}
                  {step === 1 && (
                    <div>
                      <StepHeading
                        title="Which mentees did you cover?"
                        description="Search and select everyone who attended or was discussed in this session. You can select as many as you need."
                      />
                      <div className="mt-6">
                        <MenteeMultiSelect
                          selectedIds={selectedIds}
                          onChange={setSelectedIds}
                          mentorGroupId={mentor?.groupId}
                        />
                      </div>
                    </div>
                  )}

                  {/* ============ STEP 2 — INDIVIDUAL FEEDBACK ============ */}
                  {step === 2 && (
                    <div>
                      <StepHeading
                        title="Individual feedback"
                        description="Add a comment for each mentee — participation, progress, areas to improve, or anything else you observed."
                      />

                      <div className="mt-5 flex items-center gap-3 rounded-xl bg-ink-50 px-4 py-3">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink-200">
                          <div
                            className="h-full rounded-full bg-brand-500 transition-all duration-500"
                            style={{
                              width: `${selectedStudents.length ? (commentedCount / selectedStudents.length) * 100 : 0}%`,
                            }}
                          />
                        </div>
                        <span className="shrink-0 text-xs font-semibold text-ink-600">
                          {commentedCount} of {selectedStudents.length} done
                        </span>
                      </div>

                      <div className="mt-5 space-y-4">
                        {selectedStudents.map((student, index) => {
                          const value = comments[student.id] ?? "";
                          const isMissing = showErrors && value.trim().length < 3;
                          const isDone = value.trim().length >= 3;

                          return (
                            <div
                              key={student.id}
                              className={cn(
                                "rounded-2xl border p-4 transition sm:p-5",
                                isMissing
                                  ? "border-red-300 bg-red-50/50"
                                  : isDone
                                    ? "border-brand-200 bg-white"
                                    : "border-ink-200 bg-white",
                              )}
                            >
                              <div className="flex items-center gap-3">
                                <span
                                  className={cn(
                                    "grid size-10 shrink-0 place-items-center rounded-full text-xs font-bold",
                                    isDone ? "bg-brand-500 text-white" : "bg-ink-100 text-ink-500",
                                  )}
                                >
                                  {initials(student.firstName, student.lastName)}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-sm font-bold text-ink-900">
                                    {fullName(student)}
                                  </p>
                                  <p className="truncate text-xs text-ink-500">
                                    {student.email || "No email on file"}
                                  </p>
                                </div>
                                <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-ink-400">
                                  {index + 1}/{selectedStudents.length}
                                </span>
                              </div>

                              <label htmlFor={`comment-${student.id}`} className="sr-only">
                                Feedback for {fullName(student)}
                              </label>
                              <textarea
                                id={`comment-${student.id}`}
                                rows={4}
                                value={value}
                                onChange={(event) =>
                                  setComments((prev) => ({
                                    ...prev,
                                    [student.id]: event.target.value,
                                  }))
                                }
                                placeholder={`How is ${student.firstName} doing? Participation, progress, areas to improve…`}
                                className="mt-3.5 w-full resize-y rounded-xl border border-ink-200 bg-white px-4 py-3 text-sm leading-relaxed text-ink-900 outline-none transition placeholder:text-ink-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* ============ STEP 3 — SESSION SUMMARY ============ */}
                  {step === 3 && (
                    <div>
                      <StepHeading
                        title="Session summary"
                        description="Cover the session as a whole — what was discussed and achieved, challenges, and any recommendations."
                      />

                      <div className="mt-6">
                        <label
                          htmlFor="generalComment"
                          className="text-sm font-semibold text-ink-900"
                        >
                          General session comment
                        </label>
                        <textarea
                          id="generalComment"
                          rows={8}
                          value={generalComment}
                          onChange={(event) => setGeneralComment(event.target.value)}
                          placeholder="What was discussed? What was achieved? Any challenges, observations or recommendations for the group?"
                          className={cn(
                            "mt-3 w-full resize-y rounded-xl border bg-white px-4 py-3 text-sm leading-relaxed text-ink-900 outline-none transition placeholder:text-ink-400 focus:ring-4 focus:ring-brand-100",
                            showErrors && generalComment.trim().length < 3
                              ? "border-red-300"
                              : "border-ink-200 focus:border-brand-400",
                          )}
                        />
                      </div>

                      <div className="mt-8">
                        <p className="text-sm font-semibold text-ink-900">Session resources</p>
                        <p className="mb-3 mt-1 text-xs text-ink-500">
                          Optional — slides, PDFs or documents you used during the session.
                        </p>
                        <FileDropzone files={files} onChange={setFiles} accent="brand" />
                      </div>
                    </div>
                  )}

                  {/* ============ STEP 4 — REVIEW ============ */}
                  {step === 4 && (
                    <div>
                      <StepHeading
                        title="Review your report"
                        description={`Check everything below, then send it to ${PROGRAM.feedbackInbox}.`}
                      />

                      <div className="mt-6 space-y-5">
                        <ReviewBlock title="Session details" onEdit={() => setStep(0)}>
                          <dl className="grid gap-3 sm:grid-cols-2">
                            <ReviewItem label="Mentor" value={mentor?.name ?? "—"} />
                            <ReviewItem
                              label="Group"
                              value={mentor ? groupLabel(mentor.groupId) : "—"}
                            />
                            <ReviewItem label="Session date" value={formatLongDate(sessionDate)} />
                            <ReviewItem
                              label="Mentees covered"
                              value={String(selectedStudents.length)}
                            />
                          </dl>
                        </ReviewBlock>

                        <ReviewBlock
                          title={`Individual feedback (${selectedStudents.length})`}
                          onEdit={() => setStep(2)}
                        >
                          <ul className="space-y-3">
                            {selectedStudents.map((student) => (
                              <li
                                key={student.id}
                                className="rounded-xl border border-ink-100 bg-white p-3.5"
                              >
                                <p className="flex items-center gap-2 text-sm font-bold text-ink-900">
                                  <span className="grid size-7 place-items-center rounded-full bg-brand-100 text-[10px] font-bold text-brand-700">
                                    {initials(student.firstName, student.lastName)}
                                  </span>
                                  {fullName(student)}
                                </p>
                                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink-600">
                                  {comments[student.id]?.trim()}
                                </p>
                              </li>
                            ))}
                          </ul>
                        </ReviewBlock>

                        <ReviewBlock title="General session comment" onEdit={() => setStep(3)}>
                          <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-600">
                            {generalComment.trim()}
                          </p>
                        </ReviewBlock>

                        <ReviewBlock
                          title={`Resources (${files.length})`}
                          onEdit={() => setStep(3)}
                        >
                          {files.length === 0 ? (
                            <p className="text-sm text-ink-500">No files attached.</p>
                          ) : (
                            <ul className="space-y-1.5 text-sm text-ink-700">
                              {files.map((file) => (
                                <li key={file.name} className="truncate">
                                  • {file.name}
                                </li>
                              ))}
                            </ul>
                          )}
                        </ReviewBlock>
                      </div>

                      {status === "error" && (
                        <div className="mt-6">
                          <StatusMessage tone="error" title="Your report was not sent">
                            {message}
                          </StatusMessage>
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* ---------- Inline validation ---------- */}
              {showErrors && stepIssue && step !== 4 && (
                <div className="mt-6">
                  <StatusMessage tone="warning">{stepIssue}</StatusMessage>
                </div>
              )}

              {/* ---------- Navigation ---------- */}
              <div className="mt-8 flex flex-col-reverse gap-3 border-t border-ink-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
                {step > 0 ? (
                  <button
                    type="button"
                    onClick={goBack}
                    disabled={status === "submitting"}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-ink-200 px-5 py-3 text-sm font-semibold text-ink-700 transition hover:bg-ink-50 disabled:opacity-50"
                  >
                    <ArrowLeft className="size-4" aria-hidden />
                    Back
                  </button>
                ) : (
                  <Link
                    href="/"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-ink-200 px-5 py-3 text-sm font-semibold text-ink-700 transition hover:bg-ink-50"
                  >
                    <ArrowLeft className="size-4" aria-hidden />
                    Cancel
                  </Link>
                )}

                {step < STEPS.length - 1 ? (
                  <button
                    type="button"
                    onClick={goNext}
                    className={cn(
                      "inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition",
                      stepIssue
                        ? "bg-ink-300"
                        : "bg-brand-500 shadow-lg shadow-brand-500/25 hover:bg-brand-600",
                    )}
                  >
                    Continue
                    <ArrowRight className="size-4" aria-hidden />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={status === "submitting"}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {status === "submitting" ? (
                      <>
                        <LoaderCircle className="size-4 animate-spin" aria-hidden />
                        Sending report…
                      </>
                    ) : (
                      <>
                        <Send className="size-4" aria-hidden />
                        Submit report
                      </>
                    )}
                  </button>
                )}
              </div>
            </section>
          </div>

          {/* ---------- Context footer ---------- */}
          <p className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-ink-500">
            <Users className="size-3.5" aria-hidden />
            Delivered to {PROGRAM.feedbackInbox}
          </p>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}

/* ==========================================================================
 * Small presentational helpers
 * ========================================================================== */
function StepHeading({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-ink-900 sm:text-2xl">
        {title}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-500">{description}</p>
    </div>
  );
}

function ReviewBlock({
  title,
  onEdit,
  children,
}: {
  title: string;
  onEdit: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-ink-100 bg-ink-50/60 p-4 sm:p-5">
      <div className="mb-3.5 flex items-center justify-between gap-3">
        <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-ink-500">{title}</h3>
        <button
          type="button"
          onClick={onEdit}
          className="shrink-0 text-xs font-semibold text-brand-600 transition hover:text-brand-700 hover:underline"
        >
          Edit
        </button>
      </div>
      {children}
    </div>
  );
}

function ReviewItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-400">{label}</dt>
      <dd className="mt-0.5 text-sm font-semibold text-ink-900">{value}</dd>
    </div>
  );
}
