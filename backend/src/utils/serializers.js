// The only shapes of a user that leave the API. Never send a raw Mongoose document.

export const toPublicUser = (user) => ({
  userId: user.userId,
  email: user.email,
  affiliation: user.affiliation,
  role: user.role,
  emailVerified: user.emailVerified,
  identityStatus: user.identityStatus,
  accountStatus: user.accountStatus,
  profile: {
    fullName: user.profile?.fullName ?? null,
    phone: user.profile?.phone ?? null,
    department: user.profile?.department ?? null,
    universityIdNumber: user.profile?.universityIdNumber ?? null,
    program: user.profile?.program ?? null,
    semester: user.profile?.semester ?? null,
    designation: user.profile?.designation ?? null,
    bio: user.profile?.bio ?? null,
    avatarUrl: user.profile?.avatar?.url ?? null,
  },
  createdAt: user.createdAt,
});

// What other users may see (item owner, borrow requests). Use later in item/request responses.

export const toOwnerSummary = (user) => ({
  userId: user.userId,
  fullName: user.profile?.fullName ?? null,
  department: user.profile?.department ?? null,
  affiliation: user.affiliation,
  avatarUrl: user.profile?.avatar?.url ?? null,
});
