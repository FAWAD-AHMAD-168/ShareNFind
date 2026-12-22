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

// What other users may see (item owner, borrow requests). Used in later modules.
export const toOwnerSummary = (user) => ({
  userId: user.userId,
  fullName: user.profile?.fullName ?? null,
  department: user.profile?.department ?? null,
  affiliation: user.affiliation,
  avatarUrl: user.profile?.avatar?.url ?? null,
});

// Admin who reviewed a request
const toReviewerSummary = (admin) => ({
  userId: admin.userId,
  fullName: admin.profile?.fullName ?? null,
  email: admin.email,
});

// A verification request. Pass includeUser when `user` is populated (admin views).
export const toVerificationRequest = (request, { includeUser = false } = {}) => ({
  requestId: request.requestId,
  status: request.status,
  documentType: request.documentType,
  documentFrontUrl: request.documentFront?.url ?? null,
  documentBackUrl: request.documentBack?.url ?? null,
  rejectionReason: request.rejectionReason ?? null,
  submittedAt: request.createdAt,
  reviewedAt: request.reviewedAt ?? null,
  reviewedBy: request.reviewedBy?.userId ? toReviewerSummary(request.reviewedBy) : null,
  ...(includeUser && request.user?.userId ? { user: toPublicUser(request.user) } : {}),
});
