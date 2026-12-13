// The inbox needs an email; anonymous feedback gets one that can never receive mail (.invalid is reserved).
export const ANON_EMAIL = "anonymous@feedback.invalid";
export const isAnonEmail = (e: string) => e.endsWith(".invalid");
