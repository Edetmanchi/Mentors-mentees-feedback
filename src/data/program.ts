/* ============================================================================
 * PROGRAM DATA - THE ONLY FILE YOU NEED TO EDIT
 * ============================================================================
 *
 * Data Analysis Bootcamp - Sponsored by ITF-NECA - Facilitated by Shamzbridge Consult
 *
 * ---------------------------------------------------------------------------
 * TO DO #1 - ADD THE MENTOR EMAIL ADDRESSES
 * ---------------------------------------------------------------------------
 * Find MENTORS below and replace every empty  email: ""  with the real address.
 * Until a mentor has an email, mentees in that group cannot send them a message
 * (the app tells them assignment is still pending instead of silently failing).
 *
 * ---------------------------------------------------------------------------
 * TO DO #2 - ASSIGN EACH STUDENT TO A GROUP
 * ---------------------------------------------------------------------------
 * Every student below currently has  groupId: null  (unassigned).
 * Change it to 1, 2, 3, 4 or 5 to place them in that mentor's group. e.g.
 *
 *     { firstName: "Sarah", lastName: "Agada", email: "...", groupId: 3 },
 *
 * ---------------------------------------------------------------------------
 * TO DO #3 - ADEJUMO TAIWO HAS NO EMAIL ADDRESS ON FILE
 * ---------------------------------------------------------------------------
 * Search for "Adejumo" below and fill in the address when you have it.
 *
 * ---------------------------------------------------------------------------
 * ADDING OR REMOVING PEOPLE
 * ---------------------------------------------------------------------------
 * Just add or delete a line in the STUDENTS or MENTORS array. Everything else
 * in the app (search, dropdowns, routing, emails) updates automatically.
 * ==========================================================================*/

export type GroupId = 1 | 2 | 3 | 4 | 5;

export interface Mentor {
  id: string;
  name: string;
  /** Mentee messages are delivered here. Empty string = not yet provided. */
  email: string;
  groupId: GroupId;
}

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  /** Empty string = not yet provided. */
  email: string;
  /** null = not yet assigned to a group. */
  groupId: GroupId | null;
}

/* --------------------------------------------------------------------------
 * PROGRAM BRANDING / COPY
 * ------------------------------------------------------------------------*/
export const PROGRAM = {
  name: "Data Analysis Bootcamp",
  sponsor: "ITF-NECA",
  facilitator: "Shamzbridge Consult",
  /** Every mentor submission is delivered to this address. */
  feedbackInbox: "shamzbridgeconsult@gmail.com",
} as const;

/* --------------------------------------------------------------------------
 * MENTORS - one per group
 * ------------------------------------------------------------------------*/
export const MENTORS: Mentor[] = [
  { id: "fikay-adepoju", name: "Fikay Adepoju", email: "", groupId: 1 },
  { id: "mercy-ekoh", name: "Mercy Ekoh", email: "", groupId: 2 },
  { id: "pishikeni", name: "Pishikeni", email: "", groupId: 3 },
  { id: "ibrahim-babayomi", name: "Ibrahim Babayomi", email: "", groupId: 4 },
  { id: "oluwaseun-irekoya", name: "Oluwaseun Irekoya", email: "", groupId: 5 },
];

/* --------------------------------------------------------------------------
 * STUDENTS / MENTEES - 27 participants
 * ------------------------------------------------------------------------*/
type StudentSeed = Omit<Student, "id">;

const STUDENT_SEED: StudentSeed[] = [
  { firstName: "Sarah", lastName: "Agada", email: "sarahagada143@gmail.com", groupId: null },
  { firstName: "Folakemi", lastName: "Ayodeji", email: "folakemialayande86@gmail.com", groupId: null },
  { firstName: "Ayuba", lastName: "Abdulkareem", email: "abdulkareemayuba@gmail.com", groupId: null },
  { firstName: "Hikmah", lastName: "Ishaq", email: "hikmaheniola7@gmail.com", groupId: null },
  { firstName: "Moses", lastName: "Bukola", email: "mosesbukola554@gmail.com", groupId: null },
  { firstName: "Fadilat", lastName: "Ojomo", email: "ojomofadilat@gmail.com", groupId: null },
  { firstName: "Victor", lastName: "Idoko", email: "idokovictor127@gmail.com", groupId: null },
  { firstName: "Samson", lastName: "Oguntade", email: "oguntadesamson5@gmail.com", groupId: null },
  { firstName: "Temiloluwa", lastName: "Stephen", email: "temiloluwaorimolade70@gmail.com", groupId: null },
  { firstName: "Alfred", lastName: "Habila", email: "alfredjj53@gmail.com", groupId: null },
  { firstName: "Magdaline", lastName: "Joshua", email: "magdalinejo4@gmail.com", groupId: null },
  { firstName: "Sophia Uzoamaka", lastName: "Okoro", email: "okorouzoamakasophia@gmail.com", groupId: null },
  { firstName: "Agnes", lastName: "Paul", email: "maladypaul9@gmail.com", groupId: null },
  { firstName: "Fadheelat Yetunde", lastName: "Abubakar", email: "abubakarfadheelat123@gmail.com", groupId: null },
  { firstName: "Samuel", lastName: "Odeh", email: "samuelodeh64@gmail.com", groupId: null },
  { firstName: "Aka", lastName: "Agape", email: "loveagape268@gmail.com", groupId: null },
  { firstName: "Ujunwa Chinaza", lastName: "Mbaeyi", email: "cynthiambaeyi2001@gmail.com", groupId: null },
  { firstName: "Adedeji", lastName: "Yusuff", email: "adedejioladimeji84@gmail.com", groupId: null },
  { firstName: "Joseph", lastName: "Ukim", email: "josephukim7@gmail.com", groupId: null },
  { firstName: "Faridah", lastName: "Okeniyi", email: "funkyderin03@gmail.com", groupId: null },
  { firstName: "Hadizat Funke", lastName: "Yusuf", email: "hadizatfunke94@gmail.com", groupId: null },
  { firstName: "Habiba", lastName: "Tela", email: "habibatela1302@gmail.com", groupId: null },
  { firstName: "Muhammad", lastName: "Abubakar", email: "ma.abakar@gmail.com", groupId: null },
  { firstName: "Faridah Abdulazeez", lastName: "Raji", email: "whisper2faridah@gmail.com", groupId: null },
  { firstName: "Henry", lastName: "Eze", email: "ezehenrychizoba@gmail.com", groupId: null },
  { firstName: "Solomon", lastName: "Osheidu", email: "osheidusolomon@gmail.com", groupId: null },
  // TO DO #3 - email address still needed for this participant:
  { firstName: "Adejumo", lastName: "Taiwo", email: "", groupId: null },
];

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const STUDENTS: Student[] = STUDENT_SEED.map((student, index) => ({
  ...student,
  id: slugify(student.firstName + " " + student.lastName) + "-" + (index + 1),
}));

/* --------------------------------------------------------------------------
 * LOOKUP HELPERS - used across the app, no need to edit
 * ------------------------------------------------------------------------*/
export const fullName = (student: Student) => student.firstName + " " + student.lastName;

export const getStudentById = (id: string) => STUDENTS.find((s) => s.id === id);

export const getMentorById = (id: string) => MENTORS.find((m) => m.id === id);

export const getMentorByGroup = (groupId: GroupId | null) =>
  groupId === null ? undefined : MENTORS.find((m) => m.groupId === groupId);

/** The mentor a given mentee reports to, or undefined if not yet assigned. */
export const getMentorForStudent = (student: Student) => getMentorByGroup(student.groupId);

/** A mentor can only receive mentee messages once an email address is on file. */
export const isMentorContactable = (mentor: Mentor | undefined): boolean =>
  Boolean(mentor && mentor.email.trim().length > 0);

export const getStudentsInGroup = (groupId: GroupId) =>
  STUDENTS.filter((s) => s.groupId === groupId);

export const groupLabel = (groupId: GroupId | null) =>
  groupId === null ? "Unassigned" : "Group " + groupId;
