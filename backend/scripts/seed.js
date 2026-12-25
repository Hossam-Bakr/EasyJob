const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
const loadEnv = require("../config/loadEnv");

loadEnv();

const sequelize = require("../config/database");
const defineDBRelationships = require("../models/modelsRelationships");
const User = require("../models/userModel");
const Company = require("../models/companyModel");
const UserProfile = require("../models/userProfileModel");
const CompanyProfile = require("../models/companyProfileModel");
const Industry = require("../models/industryModel");
const Category = require("../models/categoryModel");
const Skill = require("../models/skillModel");
const Job = require("../models/jobModel");
const RequiredSkill = require("../models/requiredSkillModel");

const DUMMY_PASSWORD = "Password123!";

const dummyAccounts = {
  employee: {
    firstName: "Demo",
    lastName: "Employee",
    email: "employee@easyjob.test",
    role: "user",
  },
  admin: {
    firstName: "Demo",
    lastName: "Admin",
    email: "admin@easyjob.test",
    role: "admin",
  },
  company: {
    name: "EasyJob Demo Co",
    email: "company@easyjob.test",
    phone: "01012345678",
  },
};

const sampleEmployees = [
  {
    firstName: "John",
    lastName: "Doe",
    email: "johndoe@example.com",
    profile: {
      tagline: "Experienced Backend Developer",
      birthDate: "1990-01-01",
      phone: "1234567890",
      gender: "male",
      nationality: "Egyptian",
      drivingLicense: true,
      about: "Skilled in Java and Spring",
      openToWork: true,
      country: "Egypt",
      city: "Cairo",
      area: "Heliopolis",
      currentCareerLevel: "experienced/senior",
      jobTypes: ["full-time"],
      jobTitles: ["Backend Developer"],
      jobCategories: ["Application Development"],
      totalYearsOfExperience: 5,
      educationLevel: "bachelor's degree",
      languages: ["English"],
      linkedIn: "linkedin.com/in/johndoe",
    },
  },
  {
    firstName: "Jane",
    lastName: "Doe",
    email: "janedoe@example.com",
    profile: {
      tagline: "Frontend Developer with React Experience",
      birthDate: "1992-03-12",
      phone: "0987654321",
      gender: "female",
      nationality: "Egyptian",
      drivingLicense: false,
      about: "Proficient in React and Redux",
      openToWork: true,
      country: "Egypt",
      city: "Alexandria",
      area: "Sidi Gaber",
      currentCareerLevel: "entry level",
      jobTypes: ["part-time"],
      jobTitles: ["Frontend Developer"],
      jobCategories: ["Web Development"],
      totalYearsOfExperience: 2,
      educationLevel: "bachelor's degree",
      languages: ["English", "French"],
      twitter: "twitter.com/janedoe",
    },
  },
  {
    firstName: "Mark",
    lastName: "Smith",
    email: "marksmith@example.com",
    profile: {
      tagline: "Full Stack Developer",
      birthDate: "1985-06-23",
      phone: "1112223333",
      gender: "male",
      nationality: "Egyptian",
      drivingLicense: true,
      about: "Expert in Node.js and React",
      openToWork: true,
      country: "Egypt",
      city: "Cairo",
      area: "Maadi",
      currentCareerLevel: "manager/lead",
      jobTypes: ["full-time", "freelance/project"],
      jobTitles: ["Full Stack Developer"],
      jobCategories: ["Application Development", "Web Development"],
      totalYearsOfExperience: 10,
      educationLevel: "master's degree",
      languages: ["English", "Arabic"],
      facebook: "facebook.com/fullstackdev",
      github: "github.com/fullstackdev",
      stackOverflow: "stackoverflow.com/users/fullstackdev",
      website: "fullstackdev.com",
    },
  },
  {
    firstName: "Anna",
    lastName: "Johnson",
    email: "annajohnson@example.com",
    profile: {
      tagline: "Data Scientist",
      birthDate: "1995-12-01",
      phone: "2223334444",
      gender: "female",
      nationality: "Egyptian",
      drivingLicense: true,
      about: "Specialized in Python and Machine Learning",
      openToWork: true,
      country: "Egypt",
      city: "Giza",
      area: "Dokki",
      currentCareerLevel: "experienced/senior",
      jobTypes: ["full-time"],
      jobTitles: ["Data Scientist"],
      jobCategories: ["Data Analysis"],
      totalYearsOfExperience: 4,
      educationLevel: "master's degree",
      languages: ["English"],
      linkedIn: "linkedin.com/in/datascientist",
      behance: "behance.net/datascientist",
    },
  },
  {
    firstName: "Tom",
    lastName: "Brown",
    email: "tombrown@example.com",
    profile: {
      tagline: "DevOps Engineer",
      birthDate: "1988-07-15",
      phone: "3334445555",
      gender: "male",
      nationality: "Egyptian",
      drivingLicense: true,
      about: "Experienced in AWS and Docker",
      openToWork: true,
      country: "Egypt",
      city: "Cairo",
      area: "Nasr City",
      currentCareerLevel: "experienced/senior",
      jobTypes: ["full-time"],
      jobTitles: ["DevOps Engineer"],
      jobCategories: ["Cloud Computing"],
      totalYearsOfExperience: 6,
      educationLevel: "bachelor's degree",
      languages: ["English"],
      linkedIn: "linkedin.com/in/devopsengineer",
      github: "github.com/devopsengineer",
      website: "devopsengineer.com",
    },
  },
];

const extraCompanies = [
  {
    name: "NileSoft",
    email: "hiring@nilesoft.example",
    phone: "01098765432",
    industryName: "IT/Software Development",
    profile: {
      country: "Egypt",
      city: "Cairo",
      size: "51-200",
      foundedYear: 2014,
      description:
        "NileSoft builds web and mobile products for banks, retailers, and logistics teams across MENA.",
      website: "https://nilesoft.example",
      location: { type: "Point", coordinates: [31.2357, 30.0444] },
    },
  },
  {
    name: "Cairo Analytics",
    email: "jobs@cairoanalytics.example",
    phone: "01122334455",
    industryName: "Analyst/Research",
    profile: {
      country: "Egypt",
      city: "Giza",
      size: "11-50",
      foundedYear: 2018,
      description:
        "Cairo Analytics helps operations teams turn warehouse and sales data into weekly decisions.",
      website: "https://cairoanalytics.example",
      location: { type: "Point", coordinates: [31.2089, 30.0131] },
    },
  },
];

const seedJobs = [
  {
    companyEmail: "company@easyjob.test",
    title: "Software Engineer",
    description:
      "Develop and maintain software applications for EasyJob Demo Co customers.",
    requirements:
      "Proficient in Java, SQL, and experience with Agile methodologies.",
    workplace: "remote",
    salaryRangeMin: 80000,
    salaryRangeMax: 120000,
    hideSalary: false,
    minExperience: 5,
    careerLevel: "experienced/senior",
    type: "full-time",
    country: "USA",
    city: "New York",
    openPositions: 3,
    keywords: "Java, SQL, Agile, Developer",
    location: { type: "Point", coordinates: [-74.006, 40.7128] },
    categoryNames: ["Software Development", "Application Development"],
    skills: [
      { name: "Java", minLevel: 4, minYearsOfExperience: "3-5" },
      { name: "SQL", minLevel: 3, minYearsOfExperience: "1-3" },
    ],
  },
  {
    companyEmail: "company@easyjob.test",
    title: "Frontend React Developer",
    description:
      "Build accessible React screens for job seekers, employers, and internal admin tools.",
    requirements:
      "Two or more years with React, REST APIs, and modern CSS. Portfolio required.",
    workplace: "hybrid",
    salaryRangeMin: 18000,
    salaryRangeMax: 28000,
    hideSalary: false,
    minExperience: 2,
    careerLevel: "entry level",
    type: "full-time",
    country: "Egypt",
    city: "Cairo",
    openPositions: 2,
    keywords: "React, JavaScript, CSS, Frontend",
    location: { type: "Point", coordinates: [31.2357, 30.0444] },
    categoryNames: ["Web Development", "UI/UX Design"],
    skills: [
      { name: "React", minLevel: 3, minYearsOfExperience: "1-3" },
      { name: "JavaScript", minLevel: 3, minYearsOfExperience: "1-3" },
    ],
  },
  {
    companyEmail: "hiring@nilesoft.example",
    title: "Node.js Backend Engineer",
    description:
      "Design APIs, data models, and background jobs for NileSoft client platforms.",
    requirements:
      "Hands-on Node.js, Express, MySQL, and authentication experience in production.",
    workplace: "office",
    salaryRangeMin: 25000,
    salaryRangeMax: 40000,
    hideSalary: false,
    minExperience: 3,
    careerLevel: "experienced/senior",
    type: "full-time",
    country: "Egypt",
    city: "Cairo",
    openPositions: 1,
    keywords: "Node.js, Express, MySQL, API",
    location: { type: "Point", coordinates: [31.2357, 30.0444] },
    categoryNames: ["Application Development", "Software Development"],
    skills: [
      { name: "Node.js", minLevel: 4, minYearsOfExperience: "3-5" },
      { name: "MySQL", minLevel: 3, minYearsOfExperience: "1-3" },
    ],
  },
  {
    companyEmail: "jobs@cairoanalytics.example",
    title: "Junior Data Analyst",
    description:
      "Clean operational datasets, build dashboards, and write weekly insight notes.",
    requirements:
      "SQL, spreadsheet modeling, and a clear writing style. Python is a plus.",
    workplace: "hybrid",
    salaryRangeMin: 12000,
    salaryRangeMax: 18000,
    hideSalary: false,
    minExperience: 1,
    careerLevel: "entry level",
    type: "full-time",
    country: "Egypt",
    city: "Giza",
    openPositions: 2,
    keywords: "SQL, Excel, Analytics, Dashboard",
    location: { type: "Point", coordinates: [31.2089, 30.0131] },
    categoryNames: ["Data Analysis"],
    skills: [
      { name: "SQL", minLevel: 3, minYearsOfExperience: "0-1" },
      { name: "Python", minLevel: 2, minYearsOfExperience: "0-1" },
    ],
  },
  {
    companyEmail: "hiring@nilesoft.example",
    title: "QA Automation Intern",
    description:
      "Write end-to-end checks for web apps and help the QA team keep releases stable.",
    requirements:
      "Basic JavaScript, curiosity about testing, and availability for a 3-month internship.",
    workplace: "hybrid",
    salaryRangeMin: 4000,
    salaryRangeMax: 6000,
    hideSalary: false,
    minExperience: 0,
    careerLevel: "student",
    type: "internship",
    country: "Egypt",
    city: "Cairo",
    openPositions: 3,
    keywords: "QA, Testing, JavaScript, Intern",
    location: { type: "Point", coordinates: [31.2357, 30.0444] },
    categoryNames: ["Quality Assurance"],
    skills: [{ name: "JavaScript", minLevel: 2, minYearsOfExperience: "0-1" }],
  },
];

function parseCatalogFromSql(sqlText) {
  const industries = [];
  const industryInsert = sqlText.match(
    /INSERT INTO Industries[\s\S]*?VALUES([\s\S]*?);/i
  );

  if (!industryInsert) {
    throw new Error("Could not find Industries insert in data.sql");
  }

  const industryNameRegex = /\('((?:\\'|[^'])*)'/g;
  let industryMatch;
  while ((industryMatch = industryNameRegex.exec(industryInsert[1])) !== null) {
    industries.push(industryMatch[1].replace(/\\'/g, "'"));
  }

  const categories = [];
  const categoryInsertRegex =
    /INSERT\s+INTO Categories[\s\S]*?VALUES([\s\S]*?);/gi;
  let categoryBlock;
  while ((categoryBlock = categoryInsertRegex.exec(sqlText)) !== null) {
    const rowRegex = /\('((?:\\'|[^'])*)'\s*,\s*NOW\(\)\s*,\s*NOW\(\)\s*,\s*(\d+)\)/gi;
    let rowMatch;
    while ((rowMatch = rowRegex.exec(categoryBlock[1])) !== null) {
      categories.push({
        name: rowMatch[1].replace(/\\'/g, "'"),
        industryIndex: Number(rowMatch[2]),
      });
    }
  }

  if (!industries.length || !categories.length) {
    throw new Error("Failed to parse industries or categories from data.sql");
  }

  return { industries, categories };
}

async function ensureDatabase() {
  const dbName = process.env.DB_NAME || process.env.MYSQLDATABASE;
  const connectionConfig = {
    host: process.env.DB_HOST || process.env.MYSQLHOST || "localhost",
    port: Number(process.env.DB_PORT || process.env.MYSQLPORT) || 3306,
    user: process.env.DB_USER || process.env.MYSQLUSER,
    password: process.env.DB_PASSWORD || process.env.MYSQLPASSWORD,
  };

  try {
    const connection = await mysql.createConnection({
      ...connectionConfig,
      database: dbName,
    });
    await connection.end();
    return;
  } catch (error) {
    if (error.code !== "ER_BAD_DB_ERROR") {
      throw error;
    }
  }

  const connection = await mysql.createConnection(connectionConfig);
  await connection.query(
    `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await connection.end();
}

async function upsertUser(account, profileData) {
  const [user] = await User.findOrCreate({
    where: { email: account.email },
    defaults: {
      firstName: account.firstName,
      lastName: account.lastName,
      email: account.email,
      password: DUMMY_PASSWORD,
      role: account.role || "user",
      active: true,
    },
  });

  user.firstName = account.firstName;
  user.lastName = account.lastName;
  user.role = account.role || "user";
  user.active = true;
  user.password = DUMMY_PASSWORD;
  await user.save();

  const [profile] = await UserProfile.findOrCreate({
    where: { UserId: user.id },
    defaults: {
      UserId: user.id,
      openToWork: true,
      ...(profileData || {}),
    },
  });

  if (profileData) {
    await profile.update(profileData);
  }

  return user;
}

async function upsertCompany(account, industryId, profileData) {
  const [company] = await Company.findOrCreate({
    where: { email: account.email },
    defaults: {
      name: account.name,
      email: account.email,
      password: DUMMY_PASSWORD,
      phone: account.phone,
      IndustryId: industryId,
      active: true,
    },
  });

  company.name = account.name;
  company.phone = account.phone;
  company.IndustryId = industryId;
  company.active = true;
  company.password = DUMMY_PASSWORD;
  await company.save();

  const [profile] = await CompanyProfile.findOrCreate({
    where: { CompanyId: company.id },
    defaults: {
      CompanyId: company.id,
      ...(profileData || {}),
    },
  });

  if (profileData) {
    await profile.update(profileData);
  }

  return company;
}

async function seedCatalog() {
  const sqlPath = path.join(__dirname, "..", "data.sql");
  const sqlText = fs.readFileSync(sqlPath, "utf8");
  const { industries, categories } = parseCatalogFromSql(sqlText);

  const industryRecords = [];
  for (const name of industries) {
    const [industry] = await Industry.findOrCreate({
      where: { name },
      defaults: { name },
    });
    industryRecords.push(industry);
  }

  for (const category of categories) {
    const industry = industryRecords[category.industryIndex - 1];
    if (!industry) {
      continue;
    }

    await Category.findOrCreate({
      where: { name: category.name, IndustryId: industry.id },
      defaults: { name: category.name, IndustryId: industry.id },
    });
  }

  return industryRecords;
}

async function seedSkills() {
  const skillNames = [
    "Java",
    "JavaScript",
    "React",
    "Node.js",
    "SQL",
    "MySQL",
    "Python",
    "AWS",
    "Docker",
    "Git",
  ];

  const skills = {};
  for (const name of skillNames) {
    const [skill] = await Skill.findOrCreate({
      where: { name },
      defaults: { name },
    });
    skills[name] = skill;
  }
  return skills;
}

async function seedJobsForCompanies(companiesByEmail, skillsByName) {
  for (const jobData of seedJobs) {
    const company = companiesByEmail[jobData.companyEmail];
    if (!company) {
      continue;
    }

    const [job] = await Job.findOrCreate({
      where: { title: jobData.title, CompanyId: company.id },
      defaults: {
        title: jobData.title,
        description: jobData.description,
        requirements: jobData.requirements,
        workplace: jobData.workplace,
        salaryRangeMin: jobData.salaryRangeMin,
        salaryRangeMax: jobData.salaryRangeMax,
        hideSalary: jobData.hideSalary,
        minExperience: jobData.minExperience,
        careerLevel: jobData.careerLevel,
        type: jobData.type,
        country: jobData.country,
        city: jobData.city,
        openPositions: jobData.openPositions,
        keywords: jobData.keywords,
        location: jobData.location,
        CompanyId: company.id,
      },
    });

    const categories = await Category.findAll({
      where: { name: jobData.categoryNames },
    });
    if (categories.length) {
      await job.setCategories(categories);
    }

    await RequiredSkill.destroy({ where: { JobId: job.id } });
    const requiredSkills = jobData.skills
      .map((skill) => {
        const skillRecord = skillsByName[skill.name];
        if (!skillRecord) {
          return null;
        }
        return {
          JobId: job.id,
          SkillId: skillRecord.id,
          minLevel: skill.minLevel,
          minYearsOfExperience: skill.minYearsOfExperience,
        };
      })
      .filter(Boolean);

    if (requiredSkills.length) {
      await RequiredSkill.bulkCreate(requiredSkills);
    }
  }
}

async function seed() {
  await ensureDatabase();
  defineDBRelationships();
  await sequelize.authenticate();
  await sequelize.sync();

  const industries = await seedCatalog();
  const skillsByName = await seedSkills();
  const itIndustry =
    industries.find((industry) => industry.name === "IT/Software Development") ||
    industries[0];

  await upsertUser(dummyAccounts.employee, {
    tagline: "Open to frontend and full-stack roles",
    phone: "01000000001",
    gender: "male",
    nationality: "Egyptian",
    about: "Dummy employee account for local EasyJob testing.",
    openToWork: true,
    country: "Egypt",
    city: "Cairo",
    currentCareerLevel: "entry level",
    jobTypes: ["full-time"],
    jobTitles: ["Frontend Developer"],
    jobCategories: ["Web Development"],
    totalYearsOfExperience: 2,
    educationLevel: "bachelor's degree",
    languages: ["English", "Arabic"],
  });

  await upsertUser(dummyAccounts.admin, {
    tagline: "EasyJob administrator",
    about: "Dummy admin account for local EasyJob testing.",
    country: "Egypt",
    city: "Cairo",
  });

  for (const employee of sampleEmployees) {
    await upsertUser(
      {
        firstName: employee.firstName,
        lastName: employee.lastName,
        email: employee.email,
        role: "user",
      },
      employee.profile
    );
  }

  const demoCompany = await upsertCompany(
    dummyAccounts.company,
    itIndustry.id,
    {
      country: "Egypt",
      city: "Cairo",
      size: "11-50",
      foundedYear: 2020,
      description:
        "Demo employer used to post jobs and review candidates in local EasyJob tests.",
      website: "https://easyjob.test",
      location: { type: "Point", coordinates: [31.2357, 30.0444] },
    }
  );

  const companiesByEmail = {
    [demoCompany.email]: demoCompany,
  };

  for (const extraCompany of extraCompanies) {
    const industry =
      industries.find((item) => item.name === extraCompany.industryName) ||
      itIndustry;
    const company = await upsertCompany(
      extraCompany,
      industry.id,
      extraCompany.profile
    );
    companiesByEmail[company.email] = company;
  }

  await seedJobsForCompanies(companiesByEmail, skillsByName);

  const jobCount = await Job.count();
  const userCount = await User.count();
  const companyCount = await Company.count();

  console.log("Seed complete.");
  console.log(`Users: ${userCount}, Companies: ${companyCount}, Jobs: ${jobCount}`);
  console.log("Dummy logins (password: Password123!):");
  console.log("  employee@easyjob.test");
  console.log("  company@easyjob.test");
  console.log("  admin@easyjob.test");
}

seed()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await sequelize.close();
  });
