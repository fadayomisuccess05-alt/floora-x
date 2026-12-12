export type Role = "CLIENT" | "LANDLORD" | "AGENT" | "AGENCY" | "ADMIN";

export type FormState = {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};
