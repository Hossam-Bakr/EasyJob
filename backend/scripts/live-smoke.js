const base = "https://easyjob-api-production-f5786a4c.up.railway.app/api/v1";
const origin = "https://easyjob-seven.vercel.app";

async function req(name, path, { method = "GET", body, token } = {}) {
  const headers = { Origin: origin, Accept: "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers["Content-Type"] = "application/json";
  const res = await fetch(`${base}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  const snippet = text.length > 240 ? `${text.slice(0, 240)}...` : text;
  console.log(
    `${name} status=${res.status} results=${json?.results ?? "-"} message=${json?.message ?? "-"} body=${snippet}`
  );
  return { res, json };
}

(async () => {
  await req("jobs", "/jobs?limit=3");
  await req("companies", "/companies?limit=3");
  await req("categories", "/categories");
  await req("industries", "/industries");
  await req("skills", "/skills");
  await req("job1", "/jobs/1");
  await req("companyProfile", "/companies/profile/1");
  await req("counts", "/specificTasks/display-counts");
  await req("locations", "/jobs/locations");
  await req("plans", "/plans");

  const emp = await req("employeeLogin", "/auth/login", {
    method: "POST",
    body: { email: "employee@easyjob.test", password: "Password123!" },
  });
  const co = await req("companyLogin", "/auth/login", {
    method: "POST",
    body: { email: "company@easyjob.test", password: "Password123!" },
  });
  const ad = await req("adminLogin", "/auth/login", {
    method: "POST",
    body: { email: "admin@easyjob.test", password: "Password123!" },
  });

  const empToken = emp.json?.token;
  const coToken = co.json?.token;
  const adToken = ad.json?.token;

  await req("savedJobs", "/jobs/saved", { token: empToken });
  await req("userApplications", "/jobs/user-applications", { token: empToken });
  await req("userProfile", "/users/profile/1", { token: empToken });
  await req("companyJobs", "/jobs/company", { token: coToken });
  await req("companyCandidates", "/companies/1/candidates", { token: coToken });
  await req("adminUsersNoAuth", "/userManagement/search");
  await req("adminUsers", "/userManagement/search", { token: adToken });
  await req("adminCompanies", "/companyManagement/search", { token: adToken });
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
