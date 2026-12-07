export type InboxRow = {
  id: string;
  created_at: string;
  kind: "contact" | "feedback" | "volunteer";
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string | null;
  data: { units?: string[]; church?: string | null } | null;
  read: boolean;
};

export const kinds = [
  { id: "all", label: "All" },
  { id: "contact", label: "Messages" },
  { id: "volunteer", label: "Volunteers" },
  { id: "feedback", label: "Feedback" },
] as const;

export const kindLabel: Record<InboxRow["kind"], string> = { contact: "Message", volunteer: "Volunteer", feedback: "Feedback" };
