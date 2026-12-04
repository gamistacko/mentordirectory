export const AVAILABILITY_LABELS: Record<string, string> = {
  OPEN: "Open to requests",
  SELECTIVE: "Selective",
  UNAVAILABLE: "Not available",
};

export const PROFILE_TYPE_LABELS: Record<string, string> = {
  OPEN: "Open mentor",
  POTENTIAL: "Potential mentor",
};

export const MENTORSHIP_TYPE_LABELS: Record<string, string> = {
  FREE: "Free guidance",
  PAID: "Paid mentorship",
  BOTH: "Free and paid",
  UNKNOWN: "Not specified",
};

export const FORMAT_LABELS: Record<string, string> = {
  REMOTE: "Remote",
  IN_PERSON: "In person",
};

export const REQUEST_STATUS_LABELS: Record<string, string> = {
  PENDING: "Pending",
  ACCEPTED: "Accepted",
  DECLINED: "Declined",
  WITHDRAWN: "Withdrawn",
};

export const SUGGESTION_STATUS_LABELS: Record<string, string> = {
  NEW: "New",
  REVIEWED: "Reviewed",
  APPROVED: "Approved",
  REJECTED: "Rejected",
};

export const MENTOR_STATUS_LABELS: Record<string, string> = {
  DRAFT: "Draft",
  PENDING: "Pending review",
  PUBLISHED: "Published",
  HIDDEN: "Hidden",
  SUSPENDED: "Suspended",
};

export const REPORT_REASONS = [
  "Incorrect information",
  "Impersonation",
  "Inappropriate profile",
  "Spam",
  "Other concern",
];

export const VERIFICATION_LABELS: Record<string, string> = {
  VERIFIED: "Verified",
  PARTIALLY_VERIFIED: "Partially verified",
  UNVERIFIED: "Unverified",
};

export const RESEARCH_STATUS_LABELS: Record<string, string> = {
  DISCOVERED: "Discovered",
  RESEARCHING: "Researching",
  READY_FOR_REVIEW: "Ready for review",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  NEEDS_REVERIFICATION: "Needs re-verification",
  ARCHIVED: "Archived",
};

export const SOURCE_TYPE_LABELS: Record<string, string> = {
  OFFICIAL_WEBSITE: "Official website",
  COMPANY_PAGE: "Company page",
  TEAM_PAGE: "Team page",
  LINKEDIN: "LinkedIn",
  UNIVERSITY_PAGE: "University page",
  PORTFOLIO: "Portfolio",
  PUBLICATION: "Publication",
  SOCIAL_ACCOUNT: "Social account",
  CONFERENCE: "Conference profile",
  NEWS: "News article",
  OTHER: "Other source",
};

export const CONTACT_TYPE_LABELS: Record<string, string> = {
  EMAIL: "Professional email",
  LINKEDIN: "LinkedIn",
  WEBSITE: "Website",
  CONTACT_FORM: "Contact form",
  X: "X",
  GITHUB: "GitHub",
  COMPANY: "Company",
  OTHER: "Other",
};

/** The three mentorship classifications. Willingness is never assumed. */
export const MENTORSHIP_STATUS_LABELS: Record<string, string> = {
  OPEN_TO_MENTORSHIP: "Open to mentorship",
  POTENTIAL: "Potential mentor",
  UNAVAILABLE: "Mentorship unavailable",
};

export const CORRECTION_REQUEST_TYPES = ["Correction", "Removal request", "Other concern"];

/** Verified-profile milestones. Progress is read from the database, never simulated. */
export const VERIFICATION_MILESTONES = [100, 250, 500, 750, 1000];

export const COMMUNICATION_METHODS = ["Email", "Video call", "Phone", "In-app", "LinkedIn"];

export const SORT_OPTIONS = [
  { value: "recent", label: "Recently added" },
  { value: "experienced", label: "Most experienced" },
  { value: "active", label: "Recently active" },
  { value: "name", label: "Alphabetical" },
];

export const PAGE_SIZE = 24;

export const INDUSTRY_OPTIONS = [
  "Technology",
  "Financial Services",
  "Healthcare",
  "Education",
  "Retail",
  "Consumer Goods",
  "Media",
  "Manufacturing",
  "Professional Services",
  "Public Sector",
  "Non-profit",
  "Logistics",
  "Energy",
  "Real Estate",
  "Design",
  "Publishing",
  "Hospitality",
  "Agriculture",
];

export const ROLE_OPTIONS = [
  "Founder",
  "CEO",
  "Executive",
  "Engineering Manager",
  "Engineer",
  "Technical Lead",
  "Product Manager",
  "Designer",
  "Design Lead",
  "Marketer",
  "Sales",
  "Investor",
  "Researcher",
  "Data Scientist",
  "Consultant",
  "Coach",
  "Journalist",
  "Academic",
  "Operations",
  "Finance",
  "Board Member",
];

export const EXPERTISE_SUGGESTIONS = [
  "Company Building",
  "Fundraising",
  "Product Strategy",
  "Engineering Management",
  "Distributed Systems",
  "Machine Learning",
  "Brand Strategy",
  "Growth",
  "Pricing",
  "Go-to-Market",
  "Hiring",
  "Leadership",
  "Design Systems",
  "Typography",
  "Negotiation",
  "Venture Capital",
  "Operations",
  "Supply Chain",
  "Public Policy",
  "Writing",
  "Editing",
  "Coaching",
  "Career Transitions",
  "Accessibility",
];
