// Limits and file types for audio and video testimonies. Used by the form (browser) and the server.
export type UploadKind = "audio" | "video";

export const UPLOAD_LIMITS: Record<UploadKind, { mb: number; seconds: number }> = {
  audio: { mb: 20, seconds: 5 * 60 },
  video: { mb: 50, seconds: 3 * 60 },
};

/** Allowed file types and the file ending each is saved with. */
export const UPLOAD_TYPES: Record<UploadKind, Record<string, string>> = {
  audio: {
    "audio/mpeg": "mp3",
    "audio/mp3": "mp3",
    "audio/mp4": "m4a",
    "audio/x-m4a": "m4a",
    "audio/m4a": "m4a",
    "audio/aac": "aac",
    "audio/ogg": "ogg",
    "audio/opus": "ogg",
    "audio/webm": "webm",
    "audio/wav": "wav",
    "audio/x-wav": "wav",
    "audio/3gpp": "3gp",
    "audio/amr": "amr",
  },
  video: { "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov", "video/3gpp": "3gp" },
};

/** "audio/webm;codecs=opus" -> "audio/webm" */
export const baseType = (t: string) => t.split(";")[0].trim().toLowerCase();

export const UPLOAD_PATH = /^(audio|video)\/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\.[a-z0-9]{3,4}$/;
