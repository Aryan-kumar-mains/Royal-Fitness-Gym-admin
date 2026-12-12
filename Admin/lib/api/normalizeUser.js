/**
 * Single mapping point between a raw Users record and the shape the UI renders.
 *
 * If the Lambda returns different attribute names, change them here only —
 * columns, sorting, search and CSV export all read the normalized shape.
 */

/** Unwraps DynamoDB attribute values ({ S: "x" }) when the Lambda skips unmarshalling. */
function unwrap(value) {
  if (value === null || value === undefined) return value;
  if (Array.isArray(value)) return value.map(unwrap);
  if (typeof value !== "object") return value;

  const keys = Object.keys(value);
  if (keys.length === 1) {
    const [tag] = keys;
    const inner = value[tag];
    if (tag === "S" || tag === "BOOL" || tag === "$date" || tag === "$oid") return inner;
    if (tag === "N") return Number(inner);
    if (tag === "NULL") return null;
    if (tag === "L") return inner.map(unwrap);
    if (tag === "M") return unwrap(inner);
    if (tag === "SS" || tag === "NS") return inner;
  }

  return Object.fromEntries(
    Object.entries(value).map(([key, inner]) => [key, unwrap(inner)]),
  );
}

function firstDefined(...values) {
  return values.find((value) => value !== undefined && value !== null && value !== "");
}

export const STATUS = {
  ACTIVE: "active",
  INACTIVE: "inactive",
};

/**
 * Active/inactive comes from the record's own status field. Both a string
 * `status` and a boolean `isActive` are accepted; the membership end date is
 * only a fallback for records written before that field existed.
 */
function resolveStatus(raw) {
  const explicit = firstDefined(raw.status, raw.memberStatus, raw.accountStatus);
  if (typeof explicit === "string") {
    return explicit.toLowerCase() === STATUS.ACTIVE ? STATUS.ACTIVE : STATUS.INACTIVE;
  }

  const flag = firstDefined(raw.isActive, raw.active);
  if (typeof flag === "boolean") {
    return flag ? STATUS.ACTIVE : STATUS.INACTIVE;
  }

  const endDate = firstDefined(raw.membershipEndDate, raw.membershipExpiresAt);
  if (endDate) {
    return new Date(endDate).getTime() >= Date.now() ? STATUS.ACTIVE : STATUS.INACTIVE;
  }

  return STATUS.INACTIVE;
}

export function normalizeUser(record) {
  console.log("record :: ", record)
  const raw = unwrap(record) ?? {};
  const emergency = raw.emergencyContact ?? {};
  const documents = Array.isArray(raw.documents) ? (raw.documents[0] ?? {}) : (raw.documents ?? {});

  return {
    id: String(firstDefined(raw.userId, raw.id, raw._id, raw.pk, raw.email) ?? ""),
    userId: firstDefined(raw.userId, raw.memberId, raw.id, raw._id) ?? "—",
    fullName: firstDefined(raw.fullName, raw.name) ?? "",
    email: raw.email ?? "",
    phoneNumber: firstDefined(raw.phoneNumber, raw.phone, raw.mobile) ?? "",
    profileImage: firstDefined(raw.profilePicture, raw.profileImage, raw.avatar, raw.photoUrl) ?? "",
    role: String(firstDefined(raw.role, "user")).toLowerCase(),
    status: resolveStatus(raw),

    age: raw.age ?? null,
    gender: raw.gender ?? "",
    healthCondition: firstDefined(raw.healthIssue, raw.healthCondition) ?? "",

    emergencyContactName: emergency.name ?? "",
    emergencyContactPhone: emergency.phone ?? "",
    emergencyContactRelationship: emergency.relationship ?? "",

    membershipType: firstDefined(raw.membershipType, raw.plan) ?? "",
    membershipPrice: raw.membershipPrice ?? null,
    membershipStartDate:
      firstDefined(raw.membershipStartsAt, raw.membershipStartDate, raw.startDate) ?? null,
    membershipEndDate:
      firstDefined(raw.membershipExpiresAt, raw.membershipEndDate, raw.endDate) ?? null,

    paidAmount: raw.paidAmount ?? null,
    remainingAmount: raw.remainingAmount ?? null,
    paymentStatus: raw.paymentStatus ?? "",
    paymentSentName: raw.paymentSentName ?? "",
    paymentScreenshot: raw.paymentScreenshot ?? "",

    isVerified: Boolean(raw.isVerified),
    aadharCard: firstDefined(raw.aadharCard, documents.aadharCard) ?? "",
    panCard: firstDefined(raw.panCard, documents.panCard) ?? "",

    createdAt: raw.createdAt ?? null,
    updatedAt: raw.updatedAt ?? null,

    raw,
  };
}

export function normalizeUsers(records) {
  if (!Array.isArray(records)) return [];
  return records.map(normalizeUser);
}
