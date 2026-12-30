export type UpdateProfileRequest = {
  fullName: string;
  universityIdNumber: string;
  department: string;
  phone: string;
  bio: string;
  program?: string; // students only
  semester?: number; // students only
  designation?: string; // employees only
};
