export type Affiliation = "STUDENT" | "EMPLOYEE";
export type UserRole = "MEMBER" | "ADMIN";
export type IdentityStatus = "NOT_SUBMITTED" | "PENDING" | "APPROVED" | "REJECTED";
export type AccountStatus = "ACTIVE" | "SUSPENDED" | "DEACTIVATED";

export type UserProfile = {
  fullName: string | null;
  phone: string | null;
  department: string | null;
  universityIdNumber: string | null;
  program: string | null;
  semester: number | null;
  designation: string | null;
  bio: string | null;
  avatarUrl: string | null;
};

export type User = {
  userId: string;
  email: string;
  affiliation: Affiliation;
  role: UserRole;
  emailVerified: boolean;
  identityStatus: IdentityStatus;
  accountStatus: AccountStatus;
  profile: UserProfile;
  createdAt: string;
};