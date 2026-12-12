/**
 * Bundled rows used only when NEXT_PUBLIC_USE_SAMPLE_DATA=true, so the panel is
 * browsable before the Lambda endpoint is wired up. Shaped like the Users table.
 */

const MEMBER_NAMES = [
  "Rohit Sharma", "Priya Verma", "Arjun Mehta", "Aman Gupta", "Neha Singh",
  "Vikram Rathore", "Kavya Nair", "Siddharth Jain", "Ananya Bose", "Rahul Yadav",
  "Pooja Reddy", "Manish Chauhan", "Sneha Pandey", "Karan Malhotra", "Ritika Sinha",
  "Deepak Joshi", "Meera Iyer", "Abhishek Tiwari", "Shreya Das", "Nikhil Bhatt",
  "Nisha Kapoor", "Varun Saxena", "Tanya Chopra", "Harsh Agarwal", "Suneeta Villiams",
  "Gaurav Menon", "Divya Pillai", "Ramesh Kulkarni", "Swati Dubey", "Akash Rawat",
  "Ishita Ghosh", "Prateek Soni", "Lakshmi Rao", "Imran Sheikh", "Juhi Trivedi",
  "Sanjay Patil", "Komal Arora", "Yash Thakur", "Farhan Qureshi", "Nandini Shetty",
  "Ajay Bisht", "Rhea Fernandes", "Mohit Goel", "Simran Kaur", "Devendra Mishra",
  "Preeti Lamba", "Tarun Vaidya", "Aarti Bhandari",
];

const ADMIN_NAMES = ["Aryan Kumar", "Sunita Rawal", "Vivek Anand"];

const PLANS = [
  { type: "yearly", price: 5000 },
  { type: "halfYearly", price: 5400 },
  { type: "monthly", price: 1000 },
  { type: "quarterly", price: 2800 },
];

const PLAN_MONTHS = { monthly: 1, quarterly: 3, halfYearly: 6, yearly: 12 };
const GENDERS = ["Male", "Female"];
const PAYMENT_STATUSES = ["paid", "pending", "overdue"];

const ACTIVE_COUNT = 22;
const SEED_DATE = new Date("2026-12-10T00:00:00Z");

function slugEmail(name, index) {
  return `${name.toLowerCase().replace(/\s+/g, ".")}${index}@gmail.com`;
}

function shiftMonths(date, months) {
  const next = new Date(date);
  next.setMonth(next.getMonth() + months);
  return next;
}

function buildMember(name, index) {
  const plan = PLANS[index % PLANS.length];
  const isActive = index < ACTIVE_COUNT;

  // Active plans end in the future, inactive ones already lapsed.
  const endDate = isActive
    ? shiftMonths(SEED_DATE, 1 + ((index * 5) % 12))
    : shiftMonths(SEED_DATE, -(1 + ((index * 3) % 10)));
  const startDate = shiftMonths(endDate, -PLAN_MONTHS[plan.type]);

  const paid = isActive ? plan.price : Math.round(plan.price * 0.5);

  return {
    userId: `RFG${String(index + 1).padStart(4, "0")}`,
    fullName: name,
    email: slugEmail(name, index + 1),
    phoneNumber: 9000000000 + index * 2468101,
    role: "user",
    status: isActive ? "active" : "inactive",
    age: 20 + ((index * 7) % 28),
    gender: GENDERS[index % GENDERS.length],
    healthCondition: index % 6 === 0 ? "Asthma" : "",
    emergencyContact: {
      name: `Contact ${index + 1}`,
      phone: String(8800000000 + index * 1357),
      relationship: index % 2 === 0 ? "Father" : "Spouse",
    },
    membershipType: plan.type,
    membershipPrice: plan.price,
    membershipStartDate: startDate.toISOString(),
    membershipEndDate: endDate.toISOString(),
    paidAmount: paid,
    remainingAmount: plan.price - paid,
    paymentStatus: PAYMENT_STATUSES[index % PAYMENT_STATUSES.length],
    isVerified: index % 4 !== 0,
    profileImage: "",
    createdAt: shiftMonths(startDate, -1).toISOString(),
    updatedAt: startDate.toISOString(),
  };
}

function buildAdmin(name, index) {
  return {
    userId: `RFA${String(index + 1).padStart(4, "0")}`,
    fullName: name,
    email: slugEmail(name, index + 1),
    phoneNumber: 9800000000 + index * 111111,
    role: "admin",
    status: "active",
    age: 30 + index * 4,
    gender: GENDERS[index % GENDERS.length],
    membershipType: "",
    isVerified: true,
    profileImage: "",
    createdAt: shiftMonths(SEED_DATE, -(12 + index)).toISOString(),
    updatedAt: SEED_DATE.toISOString(),
  };
}

export const sampleUsers = [
  ...MEMBER_NAMES.map(buildMember),
  ...ADMIN_NAMES.map(buildAdmin),
];
