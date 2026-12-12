import UserAvatar from "./UserAvatar";
import {
  formatBoolean,
  formatCurrency,
  formatDate,
  formatDateTime,
  formatMembershipType,
  formatPhone,
  formatRelativeDays,
  formatText,
  titleCase,
} from "@/lib/utils/format";

/**
 * Every column the Users table can show. `sortValue` drives sorting, `display`
 * drives CSV export and the mobile card view, `cell` is the optional rich
 * desktop rendering. Columns not in a view's default list live behind the
 * settings icon.
 */
const ALL_COLUMNS = [
  {
    id: "avatar",
    header: "Avatar",
    group: "Identity",
    sortable: false,
    width: 56,
    align: "center",
    display: () => "",
    cell: (user) => <UserAvatar user={user} />,
  },
  {
    id: "userId",
    header: "User ID",
    group: "Identity",
    sortType: "text",
    width: 110,
    sortValue: (user) => user.userId,
    display: (user) => formatText(user.userId),
  },
  {
    id: "fullName",
    header: "Name",
    group: "Identity",
    sortType: "text",
    width: 160,
    locked: true,
    sortValue: (user) => user.fullName,
    display: (user) => formatText(user.fullName),
    cell: (user) => <span className="font-medium">{formatText(user.fullName)}</span>,
  },
  {
    id: "phoneNumber",
    header: "Phone Number",
    group: "Contact",
    sortType: "number",
    width: 150,
    sortValue: (user) => Number(user.phoneNumber) || 0,
    display: (user) => formatPhone(user.phoneNumber),
  },
  {
    id: "email",
    header: "Email",
    group: "Contact",
    sortType: "text",
    width: 205,
    sortValue: (user) => user.email,
    display: (user) => formatText(user.email),
  },
  {
    id: "membershipType",
    header: "Membership Type",
    group: "Membership",
    sortType: "text",
    width: 160,
    sortValue: (user) => formatMembershipType(user.membershipType),
    display: (user) => formatMembershipType(user.membershipType),
  },
  {
    id: "membershipEndDate",
    header: "Membership Expires At",
    group: "Membership",
    sortType: "date",
    width: 170,
    sortValue: (user) => user.membershipEndDate,
    display: (user) => formatDate(user.membershipEndDate),
    cell: (user) => (
      <div className="leading-tight">
        <div className="tracking-wide">{formatDate(user.membershipEndDate)}</div>
        <div className="text-xs text-ink-soft">{formatRelativeDays(user.membershipEndDate)}</div>
      </div>
    ),
  },
  {
    id: "role",
    header: "Role",
    group: "Identity",
    sortType: "text",
    width: 110,
    sortValue: (user) => user.role,
    display: (user) => titleCase(user.role),
  },
  {
    id: "status",
    header: "Status",
    group: "Membership",
    sortType: "text",
    width: 110,
    sortValue: (user) => user.status,
    display: (user) => titleCase(user.status),
    cell: (user) => (
      <span
        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
          user.status === "active"
            ? "bg-emerald-50 text-success"
            : "bg-stone-100 text-ink-soft"
        }`}
      >
        {titleCase(user.status)}
      </span>
    ),
  },
  {
    id: "age",
    header: "Age",
    group: "Personal",
    sortType: "number",
    width: 80,
    align: "right",
    sortValue: (user) => user.age ?? 0,
    display: (user) => formatText(user.age),
  },
  {
    id: "gender",
    header: "Gender",
    group: "Personal",
    sortType: "text",
    width: 110,
    sortValue: (user) => user.gender,
    display: (user) => titleCase(user.gender),
  },
  {
    id: "healthCondition",
    header: "Health Condition",
    group: "Personal",
    sortType: "text",
    width: 170,
    sortValue: (user) => user.healthCondition,
    display: (user) => formatText(user.healthCondition),
  },
  {
    id: "membershipStartDate",
    header: "Membership Starts At",
    group: "Membership",
    sortType: "date",
    width: 180,
    sortValue: (user) => user.membershipStartDate,
    display: (user) => formatDate(user.membershipStartDate),
  },
  {
    id: "membershipPrice",
    header: "Plan Price",
    group: "Payment",
    sortType: "number",
    width: 130,
    align: "right",
    sortValue: (user) => user.membershipPrice ?? 0,
    display: (user) => formatCurrency(user.membershipPrice),
  },
  {
    id: "paidAmount",
    header: "Paid Amount",
    group: "Payment",
    sortType: "number",
    width: 130,
    align: "right",
    sortValue: (user) => user.paidAmount ?? 0,
    display: (user) => formatCurrency(user.paidAmount),
  },
  {
    id: "remainingAmount",
    header: "Remaining Amount",
    group: "Payment",
    sortType: "number",
    width: 160,
    align: "right",
    sortValue: (user) => user.remainingAmount ?? 0,
    display: (user) => formatCurrency(user.remainingAmount),
  },
  {
    id: "paymentStatus",
    header: "Payment Status",
    group: "Payment",
    sortType: "text",
    width: 150,
    sortValue: (user) => user.paymentStatus,
    display: (user) => titleCase(user.paymentStatus),
  },
  {
    id: "isVerified",
    header: "Verified",
    group: "Account",
    sortType: "number",
    width: 100,
    sortValue: (user) => (user.isVerified ? 1 : 0),
    display: (user) => formatBoolean(user.isVerified),
  },
  {
    id: "emergencyContactName",
    header: "Emergency Contact",
    group: "Contact",
    sortType: "text",
    width: 180,
    sortValue: (user) => user.emergencyContactName,
    display: (user) => formatText(user.emergencyContactName),
  },
  {
    id: "emergencyContactPhone",
    header: "Emergency Phone",
    group: "Contact",
    sortType: "text",
    width: 160,
    sortValue: (user) => user.emergencyContactPhone,
    display: (user) => formatText(user.emergencyContactPhone),
  },
  {
    id: "emergencyContactRelationship",
    header: "Emergency Relation",
    group: "Contact",
    sortType: "text",
    width: 170,
    sortValue: (user) => user.emergencyContactRelationship,
    display: (user) => formatText(user.emergencyContactRelationship),
  },
  {
    id: "createdAt",
    header: "Joined On",
    group: "Account",
    sortType: "date",
    width: 170,
    sortValue: (user) => user.createdAt,
    display: (user) => formatDateTime(user.createdAt),
  },
  {
    id: "updatedAt",
    header: "Last Updated",
    group: "Account",
    sortType: "date",
    width: 170,
    sortValue: (user) => user.updatedAt,
    display: (user) => formatDateTime(user.updatedAt),
  },
];

const MEMBER_HIDDEN = new Set(["role"]);
const ADMIN_HIDDEN = new Set([
  "membershipType",
  "membershipEndDate",
  "membershipStartDate",
  "membershipPrice",
  "paidAmount",
  "remainingAmount",
  "paymentStatus",
  "status",
  "healthCondition",
]);

export const MEMBER_DEFAULT_VISIBLE = [
  "avatar",
  "userId",
  "fullName",
  "phoneNumber",
  "email",
  "membershipType",
  "membershipEndDate",
];

export const ADMIN_DEFAULT_VISIBLE = [
  "avatar",
  "userId",
  "fullName",
  "phoneNumber",
  "email",
  "role",
  "createdAt",
];

export function getColumns(view) {
  const hidden = view === "admins" ? ADMIN_HIDDEN : MEMBER_HIDDEN;
  return ALL_COLUMNS.filter((column) => !hidden.has(column.id));
}

export function getDefaultVisible(view) {
  return view === "admins" ? ADMIN_DEFAULT_VISIBLE : MEMBER_DEFAULT_VISIBLE;
}
