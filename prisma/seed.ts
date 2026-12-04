import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

/**
 * Fictional sample data, for development only.
 * None of these people are real. Names, companies and achievements are invented.
 */

type MentorSeed = {
  slug: string;
  name: string;
  headline: string;
  company: string;
  location: string;
  years: number;
  bio: string;
  expertise: string[];
  industries: string[];
  roles: string[];
  helpTopics: string[];
  menteePreferences?: string;
  formats: string[];
  type: "FREE" | "PAID" | "BOTH";
  availability: "OPEN" | "SELECTIVE" | "UNAVAILABLE";
  accepting?: boolean;
  verification: "VERIFIED" | "UNVERIFIED";
  profileType: "OPEN" | "POTENTIAL";
  featured?: number;
  links?: Record<string, string>;
  experiences: {
    position: string;
    company: string;
    startYear?: number;
    endYear?: number;
    current?: boolean;
    description?: string;
  }[];
  educations?: {
    institution: string;
    qualification: string;
    field?: string;
    startYear?: number;
    endYear?: number;
  }[];
  achievements?: { title: string; description?: string; year?: number }[];
  categories: string[];
};

const categories: [string, string, string, string][] = [
  ["Entrepreneurship", "entrepreneurship", "Founders and operators building companies, teams, and the systems that hold them together.", "◆"],
  ["Startups", "startups", "People who have taken an idea from a first conversation to a working company.", "◇"],
  ["Software Development", "software-development", "Engineers who build and ship software at depth, from systems to product surfaces.", "◈"],
  ["Artificial Intelligence", "artificial-intelligence", "Researchers and builders working with machine learning in production.", "◉"],
  ["Marketing", "marketing", "Brand, growth, and communications leaders who have built audiences that last.", "◎"],
  ["Business & Strategy", "business-strategy", "Operators and advisors who shape how companies are positioned and run.", "◻"],
  ["Design & Creativity", "design-creativity", "Designers, art directors, and makers with a point of view.", "▢"],
  ["Finance", "finance", "People who work with capital, governance, and the arithmetic of a business.", "◼"],
  ["Career Development", "career-development", "People who have navigated transitions, promotions, and pivots themselves.", "○"],
  ["Sales", "sales", "Revenue leaders who understand relationships, pipelines, and honest selling.", "◉"],
  ["Content Creation", "content-creation", "Writers, editors, and creators building durable bodies of work.", "▣"],
  ["Leadership", "leadership", "Executives and managers who have grown teams through hard seasons.", "▲"],
  ["Product Management", "product-management", "Product leaders who decide what gets built, and what does not.", "◐"],
  ["Engineering", "engineering", "People who build systems that other people depend on.", "◑"],
  ["Personal Development", "personal-development", "Mentors on the longer work of becoming who you want to be.", "●"],
];

const mentors: MentorSeed[] = [
  {
    slug: "amara-osei",
    name: "Amara Osei",
    headline: "Founder & CEO, Ledgerline",
    company: "Ledgerline",
    location: "London, United Kingdom",
    years: 16,
    bio: "Amara built Ledgerline from a two-person side project into a regulated payments company serving small businesses across three continents. She writes and speaks about operating in heavily regulated markets, and is unusually candid about the years the company nearly did not survive.",
    expertise: ["Fintech", "Company Building", "Regulation", "Fundraising"],
    industries: ["Financial Services", "Technology"],
    roles: ["Founder", "CEO"],
    helpTopics: [
      "Getting from prototype to a first regulated customer",
      "Hiring your first ten people",
      "Deciding whether to raise, and from whom",
    ],
    menteePreferences: "Founders in the first three years of a regulated or infrastructure business.",
    formats: ["REMOTE", "IN_PERSON"],
    type: "FREE",
    availability: "OPEN",
    verification: "VERIFIED",
    profileType: "OPEN",
    featured: 1,
    links: { linkedin: "https://www.linkedin.com/in/example-amara-osei", website: "https://example.com/amara" },
    experiences: [
      {
        position: "Founder & CEO",
        company: "Ledgerline",
        startYear: 2013,
        current: true,
        description:
          "Built a payments platform for small businesses from a two-person project into a licensed operator in three markets.",
      },
      {
        position: "Head of Payments",
        company: "Meridian Bank",
        startYear: 2009,
        endYear: 2013,
        description: "Ran card issuing and merchant acquiring for the bank's business banking division.",
      },
    ],
    educations: [
      { institution: "London School of Economics", qualification: "MSc", field: "Economics", startYear: 2006, endYear: 2007 },
    ],
    achievements: [
      { title: "Licensed in three markets", description: "Led Ledgerline through its first two regulatory approvals.", year: 2019 },
      { title: "The Long Compliance", description: "An essay series on building financial products under regulation.", year: 2021 },
    ],
    categories: ["entrepreneurship", "finance", "leadership"],
  },
  {
    slug: "daniel-reyes",
    name: "Daniel Reyes",
    headline: "Principal Engineer, Northwind Systems",
    company: "Northwind Systems",
    location: "Austin, United States",
    years: 14,
    bio: "Daniel has spent his career on the unglamorous parts of software: distributed storage, migrations that cannot fail, and on-call rotations people can live with. He mentors engineers moving from senior to staff, and enjoys the specific problem of making a large system boring again.",
    expertise: ["Distributed Systems", "Backend Engineering", "Reliability", "Technical Leadership"],
    industries: ["Technology", "Cloud Infrastructure"],
    roles: ["Engineer", "Technical Lead"],
    helpTopics: [
      "Preparing for a staff engineer role",
      "Designing systems that survive their first year",
      "Running an on-call rotation people can live with",
    ],
    menteePreferences: "Engineers with at least three years of experience moving into systems work or technical leadership.",
    formats: ["REMOTE"],
    type: "FREE",
    availability: "OPEN",
    verification: "VERIFIED",
    profileType: "OPEN",
    featured: 2,
    links: { github: "https://github.com/example-danielreyes", website: "https://example.com/daniel" },
    experiences: [
      {
        position: "Principal Engineer",
        company: "Northwind Systems",
        startYear: 2019,
        current: true,
        description: "Led the rewrite of the replication layer with no customer-visible downtime.",
      },
      {
        position: "Senior Engineer",
        company: "Cartograph",
        startYear: 2015,
        endYear: 2019,
        description: "Built the geospatial data platform behind the company's mapping products.",
      },
    ],
    achievements: [
      {
        title: "Zero-downtime storage migration",
        description: "Moved the primary data store to a new engine over eighteen months with no unplanned customer outage.",
        year: 2023,
      },
    ],
    categories: ["engineering", "software-development"],
  },
  {
    slug: "priya-raman",
    name: "Priya Raman",
    headline: "VP Product, Halcyon Health",
    company: "Halcyon Health",
    location: "Bengaluru, India",
    years: 13,
    bio: "Priya leads product for clinical software used in more than four hundred hospitals, and has spent a decade helping paper-based workflows disappear without breaking them. She is a patient, structured mentor for people entering health technology from either side of the fence.",
    expertise: ["Product Strategy", "Healthcare", "Discovery", "Team Building"],
    industries: ["Healthcare", "Technology"],
    roles: ["Product Manager", "Executive"],
    helpTopics: [
      "Running discovery in conservative industries",
      "Hiring your first product team",
      "Writing strategy documents people actually use",
    ],
    formats: ["REMOTE", "IN_PERSON"],
    type: "BOTH",
    availability: "SELECTIVE",
    verification: "VERIFIED",
    profileType: "OPEN",
    featured: 2,
    experiences: [
      { position: "VP Product", company: "Halcyon Health", startYear: 2020, current: true, description: "Leads a product group of forty across clinical workflow and patient access." },
      { position: "Director of Product", company: "Practo", startYear: 2016, endYear: 2020 },
    ],
    educations: [
      { institution: "Indian Institute of Management, Bangalore", qualification: "MBA", field: "Strategy", startYear: 2010, endYear: 2012 },
    ],
    categories: ["product-management", "leadership", "business-strategy"],
  },
  {
    slug: "marcus-feld",
    name: "Marcus Feld",
    headline: "Managing Partner, Feld & Co.",
    company: "Feld & Co.",
    location: "Austin, United States",
    years: 24,
    bio: "Marcus has invested in and advised software companies for two decades, most of them at the awkward stage between a good product and a real business. He is direct about what he does not know, and is particularly useful on pricing, go-to-market sequencing, and the decision of when to raise money at all.",
    expertise: ["Venture Capital", "Go-to-Market", "Pricing", "Board Work"],
    industries: ["Financial Services", "Technology"],
    roles: ["Investor", "Board Member"],
    helpTopics: ["Deciding whether to raise", "A first enterprise sales motion", "Pricing a product for the first time"],
    formats: ["REMOTE", "IN_PERSON"],
    type: "FREE",
    availability: "SELECTIVE",
    verification: "UNVERIFIED",
    profileType: "POTENTIAL",
    experiences: [
      { position: "Managing Partner", company: "Feld & Co.", startYear: 2014, current: true, description: "Early-stage investor and board member in twelve software companies." },
      { position: "Partner", company: "Ridge Capital", startYear: 2002, endYear: 2014 },
    ],
    categories: ["finance", "business-strategy", "startups"],
  },
  {
    slug: "sofia-lindqvist",
    name: "Sofia Lindqvist",
    headline: "Chief Marketing Officer, Bright Harbour",
    company: "Bright Harbour",
    location: "Stockholm, Sweden",
    years: 18,
    bio: "Sofia has run marketing at a twelve-person startup, a public company, and one turnaround that nobody thought would work. She believes most marketing problems are clarity problems, and works best with people who want to think before they spend.",
    expertise: ["Brand Strategy", "Positioning", "Marketing Leadership", "Communications"],
    industries: ["Technology", "Consumer Goods"],
    roles: ["Executive", "Marketer"],
    helpTopics: ["Writing a positioning document", "Marketing with a small budget", "Moving from specialist to marketing leader"],
    formats: ["REMOTE"],
    type: "FREE",
    availability: "OPEN",
    verification: "VERIFIED",
    profileType: "OPEN",
    featured: 3,
    experiences: [
      { position: "Chief Marketing Officer", company: "Bright Harbour", startYear: 2021, current: true },
      { position: "VP Brand", company: "Nordkap", startYear: 2015, endYear: 2021 },
    ],
    categories: ["marketing", "leadership", "business-strategy"],
  },
  {
    slug: "tom-as-ferreira",
    name: "Tomás Ferreira",
    headline: "Founder, Atlas Logistics",
    company: "Atlas Logistics",
    location: "São Paulo, Brazil",
    years: 19,
    bio: "Tomás started Atlas after a decade running operations for a large retailer, and has spent the years since learning how much of logistics is negotiation and how little is software. He is generous with time for founders building businesses that depend on physical infrastructure.",
    expertise: ["Logistics", "Operations", "Supply Chain", "Company Building"],
    industries: ["Logistics", "Retail"],
    roles: ["Founder", "Operator"],
    helpTopics: ["Building a business that depends on physical infrastructure", "Negotiating with suppliers", "Operations before software"],
    formats: ["REMOTE", "IN_PERSON"],
    type: "FREE",
    availability: "OPEN",
    verification: "UNVERIFIED",
    profileType: "OPEN",
    experiences: [
      { position: "Founder", company: "Atlas Logistics", startYear: 2011, current: true, description: "Built a regional freight network serving mid-sized manufacturers." },
      { position: "Operations Director", company: "Grupo Sul", startYear: 2001, endYear: 2011 },
    ],
    categories: ["entrepreneurship", "business-strategy"],
  },
  {
    slug: "anjali-desai",
    name: "Anjali Desai",
    headline: "Staff Data Scientist, Quanta Research",
    company: "Quanta Research",
    location: "Bengaluru, India",
    years: 11,
    bio: "Anjali works at the boundary between research and production, and people on that boundary both are valuable when a model has to earn its keep. She is a clear-eyed mentor for people moving into machine learning from adjacent disciplines.",
    expertise: ["Machine Learning", "Experimentation", "Python", "Research Transfer"],
    industries: ["Technology", "Artificial Intelligence"],
    roles: ["Data Scientist", "Researcher"],
    helpTopics: ["Transitioning into machine learning", "Evaluating models honestly", "Getting research adopted by product teams"],
    formats: ["REMOTE"],
    type: "FREE",
    availability: "OPEN",
    verification: "UNVERIFIED",
    profileType: "OPEN",
    featured: 4,
    experiences: [
      { position: "Staff Data Scientist", company: "Quanta Research", startYear: 2019, current: true },
      { position: "Data Scientist", company: "Sable Analytics", startYear: 2014, endYear: 2019 },
    ],
    educations: [{ institution: "IIT Madras", qualification: "M.Tech", field: "Computer Science", startYear: 2011, endYear: 2013 }],
    categories: ["artificial-intelligence", "software-development", "career-development"],
  },
  {
    slug: "hana-suzuki",
    name: "Hana Suzuki",
    headline: "Design Director, Studio Kaze",
    company: "Studio Kaze",
    location: "Kyoto, Japan",
    years: 16,
    bio: "Hana runs a small studio that designs books, identities, and the occasional product interface. She cares about typography, patience, and the long work of making something that still looks considered ten years after it shipped.",
    expertise: ["Typography", "Editorial Design", "Art Direction", "Design Systems"],
    industries: ["Design", "Publishing"],
    roles: ["Designer", "Design Lead"],
    helpTopics: ["Editorial and print craft", "Building a design system people keep using", "Presenting work to non-designers"],
    formats: ["REMOTE"],
    type: "FREE",
    availability: "SELECTIVE",
    verification: "UNVERIFIED",
    profileType: "POTENTIAL",
    experiences: [
      { position: "Design Director", company: "Studio Kaze", startYear: 2016, current: true, description: "Leads editorial and identity work for publishers and cultural institutions." },
      { position: "Senior Designer", company: "Maru Press", startYear: 2012, endYear: 2016 },
    ],
    categories: ["design-creativity", "content-creation"],
  },
  {
    slug: "ibrahim-al-sayed",
    name: "Ibrahim Al-Sayed",
    headline: "Partner, Crescent Ventures",
    company: "Crescent Ventures",
    location: "Dubai, United Arab Emirates",
    years: 21,
    bio: "Ibrahim has backed founders in the Middle East and South Asia for fifteen years, and has seen enough companies fail to have opinions about which ones will not. He is unusually generous with introductions and unusually impatient with pitch theatre.",
    expertise: ["Venture Capital", "Emerging Markets", "Fundraising", "Strategy"],
    industries: ["Financial Services", "Technology"],
    roles: ["Investor"],
    helpTopics: ["Raising in emerging markets", "Building a board you can work with", "The first institutional round"],
    formats: ["REMOTE", "IN_PERSON"],
    type: "BOTH",
    availability: "SELECTIVE",
    verification: "VERIFIED",
    profileType: "POTENTIAL",
    experiences: [
      { position: "Partner", company: "Crescent Ventures", startYear: 2016, current: true },
      { position: "Investment Director", company: "Gulf Growth Partners", startYear: 2008, endYear: 2016 },
    ],
    categories: ["finance", "startups", "business-strategy"],
  },
  {
    slug: "grace-mwangi",
    name: "Grace Mwangi",
    headline: "Director of Engineering, Savannah Tech",
    company: "Savannah Tech",
    location: "Nairobi, Kenya",
    years: 15,
    bio: "Grace leads engineering for a payments platform used by cooperatives across East Africa. She has built teams in three countries and is a thoughtful mentor for engineers who want to grow without leaving the technical track.",
    expertise: ["Engineering Management", "Mobile", "Fintech", "Hiring"],
    industries: ["Financial Services", "Technology"],
    roles: ["Engineering Manager", "Executive"],
    helpTopics: ["Growing into engineering management", "Hiring and onboarding well", "Building teams across time zones"],
    menteePreferences: "Engineers with four or more years of experience, particularly those considering management.",
    formats: ["REMOTE"],
    type: "FREE",
    availability: "OPEN",
    verification: "VERIFIED",
    profileType: "OPEN",
    experiences: [
      { position: "Director of Engineering", company: "Savannah Tech", startYear: 2018, current: true, description: "Leads platform, mobile, and infrastructure engineering across three countries." },
      { position: "Engineering Manager", company: "Kite Labs", startYear: 2013, endYear: 2018 },
    ],
    categories: ["engineering", "leadership", "career-development"],
  },
  {
    slug: "oliver-bennett",
    name: "Oliver Bennett",
    headline: "Founder & CTO, Fieldnote",
    company: "Fieldnote",
    location: "Manchester, United Kingdom",
    years: 9,
    bio: "Oliver left a comfortable staff engineering role to start Fieldnote, a tool for field researchers, and has spent the years since learning how much of a young company is spent deciding what not to build.",
    expertise: ["Startups", "Engineering", "Technical Strategy", "Hiring"],
    industries: ["Technology", "Software"],
    roles: ["Founder", "Engineer"],
    helpTopics: ["Choosing what not to build", "Technical debt in a young company", "Being a first-time technical founder"],
    formats: ["REMOTE", "IN_PERSON"],
    type: "FREE",
    availability: "OPEN",
    verification: "UNVERIFIED",
    profileType: "POTENTIAL",
    experiences: [{ position: "Founder & CTO", company: "Fieldnote", startYear: 2019, current: true }],
    categories: ["startups", "engineering", "entrepreneurship"],
  },
  {
    slug: "rafael-duarte",
    name: "Rafael Duarte",
    headline: "Sales Director, Vantage Cloud",
    company: "Vantage Cloud",
    location: "Lisbon, Portugal",
    years: 17,
    bio: "Rafael has sold software in four languages and three continents, mostly to companies that were skeptical at the start. He is unusually candid about the parts of sales that are about listening, and is a patient mentor for technical people who suddenly have a number to carry.",
    expertise: ["Enterprise Sales", "Revenue Operations", "Negotiation", "Sales Leadership"],
    industries: ["Technology", "Cloud Infrastructure"],
    roles: ["Sales", "Commercial"],
    helpTopics: ["Your first enterprise deal", "Moving from engineering into sales", "Building a sales process without a big team"],
    formats: ["REMOTE", "IN_PERSON"],
    type: "FREE",
    availability: "OPEN",
    verification: "UNVERIFIED",
    profileType: "OPEN",
    experiences: [
      { position: "Sales Director", company: "Vantage Cloud", startYear: 2018, current: true },
      { position: "Enterprise Account Executive", company: "Solaris Data", startYear: 2011, endYear: 2018 },
    ],
    categories: ["sales", "career-development", "business-strategy"],
  },
  {
    slug: "mei-lin-chen",
    name: "Mei Lin Chen",
    headline: "Growth Lead, Tidepool",
    company: "Tidepool",
    location: "Singapore",
    years: 9,
    bio: "Mei Lin built her career on the product side of growth, which means she is more interested in retention curves than acquisition hacks. She is generous with early-stage teams trying to find a metric worth caring about.",
    expertise: ["Growth", "Retention", "Product Analytics", "Experimentation"],
    industries: ["Technology", "Consumer Goods"],
    roles: ["Marketer", "Product Manager"],
    helpTopics: ["Choosing a growth metric", "Reading a retention curve", "Running experiments without a data team"],
    formats: ["REMOTE"],
    type: "FREE",
    availability: "OPEN",
    verification: "UNVERIFIED",
    profileType: "OPEN",
    experiences: [{ position: "Growth Lead", company: "Tidepool", startYear: 2020, current: true }],
    categories: ["marketing", "product-management", "career-development"],
  },
  {
    slug: "anika-sharma",
    name: "Anika Sharma",
    headline: "Founder, Threadline",
    company: "Threadline",
    years: 8,
    location: "Mumbai, India",
    bio: "Anika left a product role to start Threadline, a clothing company built around repair and resale. She is open about the parts that were harder than expected, and helps people work out whether their idea can survive contact with operations.",
    expertise: ["Sustainability", "E-commerce", "Supply Chain", "Founder"],
    industries: ["Retail", "Consumer Goods"],
    roles: ["Founder", "Product Manager"],
    helpTopics: ["Validating a consumer business", "Working with suppliers for the first time", "Building a brand without a big budget"],
    formats: ["REMOTE", "IN_PERSON"],
    type: "FREE",
    availability: "OPEN",
    verification: "VERIFIED",
    profileType: "OPEN",
    featured: 5,
    experiences: [{ position: "Founder & CEO", company: "Threadline", startYear: 2020, current: true }],
    educations: [{ institution: "National Institute of Design", qualification: "B.Des", field: "Industrial Design", startYear: 2010, endYear: 2014 }],
    categories: ["entrepreneurship", "design-creativity", "marketing"],
  },
  {
    slug: "david-kim",
    name: "David Kim",
    headline: "Product Design Lead, Orbit",
    company: "Orbit",
    location: "Seoul, South Korea",
    years: 12,
    bio: "David designs tools for people who spend their whole day inside software. He cares about density, keyboard workflows, and the difference between a feature and a habit, and is a generous reviewer of early work.",
    expertise: ["Interaction Design", "Design Systems", "Prototyping", "Accessibility"],
    industries: ["Technology", "Design"],
    roles: ["Designer", "Design Lead"],
    helpTopics: ["Designing for expert users", "Building a design system people keep", "Portfolio review"],
    formats: ["REMOTE", "IN_PERSON"],
    type: "FREE",
    availability: "OPEN",
    verification: "VERIFIED",
    profileType: "OPEN",
    experiences: [
      { position: "Product Design Lead", company: "Orbit", startYear: 2020, current: true },
      { position: "Senior Product Designer", company: "Toss", startYear: 2015, endYear: 2020 },
    ],
    categories: ["design-creativity", "product-management"],
  },
  {
    slug: "fatima-zahra",
    name: "Fatima Zahra",
    headline: "AI Research Lead, Meridian AI",
    company: "Meridian AI",
    location: "Casablanca, Morocco",
    years: 10,
    bio: "Fatima leads a small research group working on retrieval systems for languages with very little training data. She is direct about the gap between benchmark results and real deployments, and she mentors people entering AI without a traditional machine-learning background.",
    expertise: ["Machine Learning", "Retrieval Systems", "Python", "Research"],
    industries: ["Artificial Intelligence", "Technology"],
    roles: ["Researcher", "Data Scientist"],
    helpTopics: ["Entering AI without a PhD", "Reading papers efficiently", "Building a research habit alongside a job"],
    formats: ["REMOTE"],
    type: "FREE",
    availability: "OPEN",
    verification: "VERIFIED",
    profileType: "OPEN",
    featured: 6,
    experiences: [
      { position: "AI Research Lead", company: "Meridian AI", startYear: 2021, current: true },
      { position: "Research Scientist", company: "Institut Lumen", startYear: 2016, endYear: 2021 },
    ],
    educations: [{ institution: "Université Mohammed V", qualification: "PhD", field: "Computer Science", startYear: 2012, endYear: 2016 }],
    achievements: [
      { title: "Open retrieval benchmark", description: "Maintains a public evaluation suite for low-resource retrieval.", year: 2023 },
    ],
    categories: ["artificial-intelligence", "career-development", "personal-development"],
  },
  {
    slug: "samuel-okonkwo",
    name: "Samuel Okonkwo",
    headline: "Managing Director, Ashford Capital",
    company: "Ashford Capital",
    location: "Accra, Ghana",
    years: 18,
    bio: "Samuel invests in small and mid-sized businesses across West Africa and has sat on more boards than he can remember. He is practical about governance, patient with first-time founders, and honest about what capital can and cannot fix.",
    expertise: ["Private Equity", "Governance", "Capital Raising", "Strategy"],
    industries: ["Financial Services"],
    roles: ["Investor", "Executive"],
    helpTopics: ["Preparing for your first board", "Raising growth capital", "Governance for family businesses"],
    formats: ["REMOTE", "IN_PERSON"],
    type: "BOTH",
    availability: "SELECTIVE",
    verification: "VERIFIED",
    profileType: "POTENTIAL",
    experiences: [{ position: "Managing Director", company: "Ashford Capital", startYear: 2012, current: true }],
    categories: ["finance", "business-strategy", "leadership"],
  },
  {
    slug: "naomi-cole",
    name: "Naomi Cole",
    headline: "Executive Coach & Former COO, Meridian Group",
    company: "Meridian Group",
    location: "Chicago, United States",
    years: 25,
    bio: "Naomi ran operations for a 4,000-person professional services firm before training as a coach. She works mostly with people in their first executive role, and is known for asking the question everyone else has been avoiding.",
    expertise: ["Executive Coaching", "Operations", "Organizational Change", "Leadership"],
    industries: ["Professional Services"],
    roles: ["Executive", "Coach"],
    helpTopics: ["Your first year as an executive", "Managing people who used to be your peers", "Deciding what to stop doing"],
    formats: ["REMOTE", "IN_PERSON"],
    type: "PAID",
    availability: "SELECTIVE",
    verification: "VERIFIED",
    profileType: "OPEN",
    experiences: [
      { position: "Chief Operating Officer", company: "Meridian Group", startYear: 2008, endYear: 2019 },
      { position: "Executive Coach", company: "Independent practice", startYear: 2019, current: true },
    ],
    categories: ["leadership", "career-development", "personal-development"],
  },
  {
    slug: "leila-haddad",
    name: "Leila Haddad",
    headline: "Investigative Journalist & Author",
    company: "Independent",
    location: "Beirut, Lebanon",
    years: 16,
    bio: "Leila has spent sixteen years reporting on money, migration, and the parts of an economy that never appear in official statistics. She teaches reporting craft to early-career journalists and writes books that take a long time.",
    expertise: ["Investigative Reporting", "Writing", "Editing", "Research"],
    industries: ["Media", "Publishing"],
    roles: ["Journalist", "Author"],
    helpTopics: ["Structuring a long investigation", "Writing a book proposal", "Editing your own work honestly"],
    formats: ["REMOTE"],
    type: "FREE",
    availability: "OPEN",
    verification: "UNVERIFIED",
    profileType: "OPEN",
    experiences: [{ position: "Independent journalist", company: "Various publications", startYear: 2012, current: true }],
    educations: [{ institution: "American University of Beirut", qualification: "BA", field: "Political Studies", startYear: 2004, endYear: 2008 }],
    achievements: [{ title: "The Informal Ledger", description: "A book on informal finance in the Levant, translated into three languages.", year: 2022 }],
    categories: ["content-creation", "career-development"],
  },
  {
    slug: "peter-novak",
    headline: "Retired Managing Partner, Novak Advisory",
    name: "Peter Novak",
    company: "Novak Advisory",
    location: "Prague, Czech Republic",
    years: 32,
    bio: "Peter spent thirty years advising manufacturers on operations before retiring from his own firm. He now takes a small number of conversations a month with people building things with their hands, and has a low tolerance for strategy that never reaches the factory floor.",
    expertise: ["Manufacturing", "Operations", "Turnarounds", "Mentoring"],
    industries: ["Industrial", "Professional Services"],
    roles: ["Advisor", "Executive"],
    helpTopics: ["Fixing a production line", "Turnarounds without casualties", "Retiring from your own company"],
    formats: ["IN_PERSON", "REMOTE"],
    type: "FREE",
    availability: "SELECTIVE",
    verification: "UNVERIFIED",
    profileType: "POTENTIAL",
    experiences: [{ position: "Managing Partner", company: "Novak Advisory", startYear: 1998, endYear: 2022 }],
    categories: ["business-strategy", "leadership", "personal-development"],
  },
  {
    slug: "jonas-weber",
    name: "Jonas Weber",
    headline: "Chief Financial Officer, Halden Industrial",
    company: "Halden Industrial",
    years: 22,
    location: "Zurich, Switzerland",
    bio: "Jonas has run finance for a mid-sized industrial group through two acquisitions and one extremely long ERP programme. He is practical about numbers and skeptical of any spreadsheet that has never met a customer.",
    expertise: ["Corporate Finance", "M&A", "Financial Planning", "Risk"],
    industries: ["Industrial", "Financial Services"],
    roles: ["Finance", "Executive"],
    helpTopics: ["Finance for founders who dislike finance", "Preparing a company for sale", "Reading your own numbers honestly"],
    formats: ["REMOTE", "IN_PERSON"],
    type: "PAID",
    availability: "UNAVAILABLE",
    accepting: false,
    verification: "UNVERIFIED",
    profileType: "POTENTIAL",
    experiences: [{ position: "Chief Financial Officer", company: "Halden Industrial", startYear: 2013, current: true }],
    categories: ["finance", "business-strategy"],
  },
  {
    slug: "james-whitmore",
    name: "James Whitmore",
    headline: "Engineering Manager, Northwind Systems",
    company: "Northwind Systems",
    years: 10,
    bio: "James manages a group of platform teams and spends a lot of his week on the parts of engineering management nobody warns you about: performance conversations, scope negotiation, and keeping good people.",
    expertise: ["Engineering Management", "Platform Engineering", "Hiring"],
    industries: ["Technology"],
    roles: ["Engineering Manager"],
    helpTopics: ["Your first six months as a manager", "Running a fair performance cycle"],
    formats: ["REMOTE"],
    type: "FREE",
    availability: "OPEN",
    location: "Dublin, Ireland",
    verification: "UNVERIFIED",
    profileType: "POTENTIAL",
    experiences: [{ position: "Engineering Manager", company: "Northwind Systems", startYear: 2019, current: true }],
    categories: ["engineering", "leadership"],
  },
  {
    slug: "ines-moreau",
    name: "Inès Moreau",
    headline: "Head of Content, La Lettre",
    company: "La Lettre",
    location: "Paris, France",
    years: 13,
    bio: "Inès runs a subscription publication with a small, opinionated editorial team. She has strong views about editing, reader trust, and the difference between publishing often and publishing well.",
    expertise: ["Editorial", "Newsletters", "Writing", "Publishing"],
    industries: ["Media"],
    roles: ["Editor", "Writer"],
    helpTopics: ["Starting a paid newsletter", "Editing other people's writing", "Building an editorial calendar"],
    formats: ["REMOTE"],
    type: "FREE",
    availability: "OPEN",
    verification: "UNVERIFIED",
    profileType: "OPEN",
    experiences: [{ position: "Head of Content", company: "La Lettre", startYear: 2017, current: true }],
    categories: ["content-creation", "marketing"],
  },
  {
    slug: "arjun-mehta",
    name: "Arjun Mehta",
    headline: "Staff Engineer, Cartograph",
    company: "Cartograph",
    location: "Toronto, Canada",
    years: 12,
    bio: "Arjun works on developer tooling and build systems, which means he spends his days making other engineers faster and his evenings explaining why that matters. He mentors engineers who want to grow into platform work.",
    expertise: ["Developer Tooling", "Build Systems", "TypeScript", "Platform Engineering"],
    industries: ["Technology"],
    roles: ["Engineer"],
    helpTopics: ["Moving into platform engineering", "TypeScript at scale", "Making internal tools people use"],
    formats: ["REMOTE"],
    type: "FREE",
    availability: "OPEN",
    verification: "UNVERIFIED",
    profileType: "POTENTIAL",
    experiences: [{ position: "Staff Engineer", company: "Cartograph", startYear: 2018, current: true }],
    categories: ["software-development", "engineering"],
  },
  {
    slug: "marta-kowalski",
    name: "Marta Kowalski",
    headline: "People Director, Northlight",
    company: "Northlight",
    location: "Warsaw, Poland",
    years: 14,
    bio: "Marta has built people functions in three companies at very different sizes, and is unusually clear-eyed about what HR can and cannot solve. She is a good first conversation for anyone who has just been handed a team.",
    expertise: ["People Operations", "Hiring", "Compensation", "Management"],
    industries: ["Technology", "Professional Services"],
    roles: ["Operations", "Manager"],
    helpTopics: ["Your first management role", "Designing a fair compensation band", "Running a hiring process that respects candidates"],
    formats: ["REMOTE", "IN_PERSON"],
    type: "BOTH",
    availability: "OPEN",
    verification: "VERIFIED",
    profileType: "OPEN",
    experiences: [{ position: "People Director", company: "Northlight", startYear: 2019, current: true }],
    categories: ["career-development", "leadership", "personal-development"],
  },
  {
    slug: "kwame-asante",
    name: "Kwame Asante",
    headline: "Associate Professor of Economics",
    company: "University of Cape Coast",
    location: "Cape Coast, Ghana",
    years: 20,
    bio: "Kwame teaches and writes about labour markets in West Africa, and has supervised more doctoral students than he can comfortably count. He is patient with people who are thinking about research for the first time.",
    expertise: ["Economics", "Research Methods", "Academic Careers", "Policy"],
    industries: ["Education", "Public Policy"],
    roles: ["Professor", "Researcher"],
    helpTopics: ["Applying to graduate school", "Writing a research proposal", "Economics for non-economists"],
    formats: ["REMOTE"],
    type: "FREE",
    availability: "SELECTIVE",
    verification: "UNVERIFIED",
    profileType: "POTENTIAL",
    experiences: [{ position: "Associate Professor", company: "University of Cape Coast", startYear: 2009, current: true }],
    categories: ["business-strategy", "personal-development", "career-development"],
  },
];

function buildSearchText(m: {
  name: string;
  headline: string;
  company: string;
  location: string;
  bio: string;
  expertise: string[];
  industries: string[];
  roles: string[];
  helpTopics: string[];
}) {
  return [
    m.name,
    m.headline,
    m.company,
    m.location,
    m.bio,
    ...m.expertise,
    ...m.industries,
    ...m.roles,
    ...m.helpTopics,
  ]
    .join(" ")
    .toLowerCase();
}

async function main() {
  const passwordHash = await bcrypt.hash("Password123!", 10);
  const adminHash = await bcrypt.hash("Admin1234!", 10);

  for (let i = 0; i < categories.length; i++) {
    const [name, slug, description, icon] = categories[i];
    await prisma.category.upsert({
      where: { slug },
      update: { name, description, icon, sortOrder: i, active: true },
      create: { name, slug, description, icon, sortOrder: i },
    });
  }

  const admin = await prisma.user.upsert({
    where: { email: "admin@mentordirectory.dev" },
    update: { role: "ADMIN" },
    create: {
      name: "Directory Admin",
      email: "admin@mentordirectory.dev",
      passwordHash: adminHash,
      role: "ADMIN",
      location: "Remote",
    },
  });

  const seeker = await prisma.user.upsert({
    where: { email: "alex@example.com" },
    update: {},
    create: {
      name: "Alex Rivera",
      email: "alex@example.com",
      passwordHash,
      role: "USER",
      location: "Lisbon, Portugal",
      interests: ["Product Management", "Career Development"],
      industries: ["Technology"],
      careerGoals: "Move from analytics into product management within two years.",
    },
  });

  const mentorOwner = await prisma.user.upsert({
    where: { email: "amara@example.com" },
    update: {},
    create: {
      name: "Amara Osei",
      email: "amara@example.com",
      passwordHash,
      role: "MENTOR",
      location: "London, United Kingdom",
    },
  });

  const catIds = Object.fromEntries(
    (await prisma.category.findMany()).map((c) => [c.slug, c.id])
  );

  const seeded = [];

  for (const m of mentors) {
    const searchText = buildSearchText({
      name: m.name,
      headline: m.headline,
      company: m.company,
      location: m.location,
      bio: m.bio,
      expertise: m.expertise,
      industries: m.industries,
      roles: m.roles,
      helpTopics: m.helpTopics,
    });

    const isOwned = m.slug === "amara-osei";

    const record = await prisma.mentor.upsert({
      where: { slug: m.slug },
      update: {
        name: m.name,
        headline: m.headline,
        company: m.company,
        location: m.location,
        bio: m.bio,
        expertise: m.expertise,
        industries: m.industries,
        roles: m.roles,
        yearsExperience: m.years,
        helpTopics: m.helpTopics,
        menteePreferences: m.menteePreferences || "",
        format: m.formats,
        mentorshipType: m.type,
        availability: m.availability,
        acceptingRequests: m.accepting ?? m.availability !== "UNAVAILABLE",
        profileType: m.profileType,
        verification: m.verification,
        status: "PUBLISHED",
        featured: Boolean(m.featured),
        featuredRank: m.featured ?? 0,
        links: m.links || {},
        searchText: buildSearchText(m),
      },
      create: {
        userId: mentorOwner && m.slug === "amara-osei" ? mentorOwner.id : undefined,
        name: m.name,
        slug: m.slug,
        headline: m.headline,
        company: m.company,
        location: m.location,
        bio: m.bio,
        expertise: m.expertise,
        industries: m.industries,
        roles: m.roles,
        yearsExperience: m.years,
        helpTopics: m.helpTopics,
        menteePreferences: m.menteePreferences ?? "",
        format: m.formats,
        mentorshipType: m.type,
        availability: m.availability,
        acceptingRequests: m.accepting ?? m.availability !== "UNAVAILABLE",
        profileType: m.profileType,
        verification: m.verification,
        status: "PUBLISHED",
        featured: Boolean(m.featured),
        featuredRank: m.featured || 0,
        links: m.links || {},
        searchText: buildSearchText({
          ...m,
          helpTopics: m.helpTopics,
        }),
        lastActiveAt: new Date(Date.now() - Math.floor(Math.random() * 20) * 86400000),
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 120) * 86400000),
        categories: {
          connect: m.categories.map((slug) => ({ slug })),
        },
        experiences: {
          create: m.experiences.map((e, index) => ({
            position: e.position,
            company: e.company,
            startYear: e.startYear,
            endYear: e.endYear,
            current: Boolean(e.current),
            description: e.description,
            sortOrder: index,
          })),
        },
        educations: m.educations
          ? {
              create: m.educations.map((e, index) => ({
                institution: e.institution,
                qualification: e.qualification,
                field: e.field,
                startYear: e.startYear,
                endYear: e.endYear,
                sortOrder: index,
              })),
            }
          : undefined,
        achievements: m.achievements
          ? {
              create: m.achievements.map((a, index) => ({
                title: a.title,
                description: a.description,
                year: a.year,
                sortOrder: index,
              })),
            }
          : undefined,
      },
    });

    if (m.slug === "amara-osei") {
      await prisma.mentor.update({ where: { id: record.id }, data: { userId: mentorOwner.id } });
      await prisma.user.update({ where: { id: mentorOwner.id }, data: { role: "MENTOR" } });
    }
  }

  // A pending profile awaiting review, so moderation has something real to show.
  const pending = await prisma.mentor.findFirst({ where: { slug: "pending-jules-adeyemi" } });
  if (!pending) {
    await prisma.mentor.create({
      data: {
        name: "Jules Adeyemi",
        slug: "pending-jules-adeyemi",
        headline: "Head of Data, Meridian Retail",
        company: "Meridian Retail",
        location: "Lagos, Nigeria",
        bio: "Fifteen years in retail analytics, currently building a data team from scratch. Submitting a profile after being encouraged to share experience with early-career analysts.",
        expertise: ["Analytics", "Retail", "Data Strategy"],
        industries: ["Retail"],
        roles: ["Data Scientist", "Manager"],
        yearsExperience: 15,
        helpTopics: ["Building a first data team", "Analytics in retail"],
        format: ["REMOTE"],
        mentorshipType: "FREE",
        availability: "OPEN",
        profileType: "OPEN",
        verification: "UNVERIFIED",
        status: "PENDING",
        searchText: "jules adeyemi head of data meridian retail lagos nigeria analytics retail data strategy",
        categories: { connect: [{ slug: "career-development" }] },
      },
    });
  }

  await prisma.savedMentor.upsert({
    where: { userId_mentorId: { userId: seeker.id, mentorId: (await prisma.mentor.findUnique({ where: { slug: "daniel-reyes" } }))!.id } },
    update: {},
    create: {
      userId: seeker.id,
      mentorId: (await prisma.mentor.findUnique({ where: { slug: "daniel-reyes" } }))!.id,
    },
  });

  const amara = await prisma.mentor.findUnique({ where: { slug: "amara-osei" } });
  if (amara) {
    const existingRequest = await prisma.mentorshipRequest.findFirst({
      where: { requesterId: seeker.id, mentorId: amara.id },
    });
    if (!existingRequest) {
      await prisma.mentorshipRequest.create({
        data: {
          requesterId: seeker.id,
          mentorId: amara.id,
          introduction:
            "I lead analytics at a mid-sized logistics company and I am trying to understand what it takes to build a regulated product from the inside.",
          guidance: "How to sequence regulatory work against product work, and how to know when the company is ready to apply for a licence.",
          reason:
            "Ledgerline is the closest example I have found of a company that grew through exactly the transition I am facing.",
          method: "Video call",
          status: "PENDING",
        },
      });
    }
  }

  const suggestion = await prisma.mentorSuggestion.findFirst({ where: { personName: "Rosa Delgado" } });
  if (!suggestion) {
    await prisma.mentorSuggestion.create({
      data: {
        submittedById: seeker.id,
        personName: "Rosa Delgado",
        title: "Partner, Cobalt Studio",
        company: "Cobalt Studio",
        profileUrl: "https://www.linkedin.com/in/example-rosa-delgado",
        website: "https://example.com/rosa",
        expertise: "Service design, public sector",
        reason:
          "Rosa has spent a decade making government services usable and is unusually good at explaining the constraints to people outside the sector.",
        status: "NEW",
      },
    });
  }

  const pages: { slug: string; title: string; body: string }[] = [
    {
      slug: "about",
      title: "About the directory",
      body: "The Mentor Directory is a public record of people who have already done the thing you are trying to do.\n\nWe list two kinds of people. Open mentors have said they welcome mentorship requests. Potential mentors are accomplished people whose experience makes them worth approaching, even though they have not formally offered to mentor anyone. Both kinds of profile are meant to help you find the right person to learn from, not to sell you a course.\n\nProfiles are curated. Some are submitted by the mentors themselves, some are suggested by readers, and every suggestion is reviewed by a person before it appears here. We do not publish a profile on someone's behalf without their agreement.\n\nThis directory does not process payments, schedule meetings, or host conversations. It helps you find someone, and then gets out of the way.",
    },
    {
      slug: "privacy",
      title: "Privacy policy",
      body: "We collect only what is needed to run the directory.\n\nAccount information: your name, email address, and the profile details you choose to provide. Your email address is never shown on a public profile.\n\nMentorship requests: the introduction, guidance, and reason you write are visible to you and to the mentor you contacted. They are not public.\n\nSaved mentors and suggestions are visible only to you and, where relevant, to directory administrators.\n\nWe do not sell personal information, and we do not use third-party advertising trackers. You can request deletion of your account at any time by contacting the address on the contact page.",
    },
    {
      slug: "terms",
      title: "Terms of service",
      body: "The directory exists to help people find people worth learning from. It is not an employment service, a marketplace, or a guarantee of mentorship.\n\nProfiles are provided by mentors or curated by the directory. We verify identity where indicated, but we cannot guarantee the accuracy of every claim. Report anything that looks wrong and we will investigate.\n\nMentorship requests are an introduction, not a contract. Any arrangement you make with a mentor is between the two of you.\n\nDo not use the directory to spam, to scrape personal information, or to impersonate anyone. Accounts that do may be suspended.",
    },
  ];
  for (const page of pages) {
    await prisma.page.upsert({
      where: { slug: page.slug },
      update: {},
      create: page,
    });
  }

  const announcement = await prisma.announcement.findFirst();
  if (!announcement) {
    await prisma.announcement.create({
      data: { message: "The directory is in its first season. Profiles are reviewed by hand, usually within two working days." },
    });
  }

  console.log("Seed complete.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
