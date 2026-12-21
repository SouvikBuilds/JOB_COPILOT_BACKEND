import { companies } from "../data/companies.js";
import { Job } from "../models/job.model.js";

const stripHtml = (html = "") =>
  html
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const getJson = async (url, label) => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`${label} failed with status ${response.status}`);
  }
  return response.json();
};

const fetchGreenhouse = async (company) => {
  const data = await getJson(
    `https://boards-api.greenhouse.io/v1/boards/${company.slug}/jobs?content=true`,
    `Greenhouse ${company.slug}`,
  );
  return data.jobs.map((job) => ({
    externalId: String(job.id),
    title: job.title,
    company: company.company,
    location: job.location?.name || "",
    url: job.absolute_url,
    description: stripHtml(job.content),
    platform: "greenhouse",
  }));
};

const fetchLever = async (company) => {
  const data = await getJson(
    `https://api.lever.co/v0/postings/${company.slug}?mode=json`,
    `Lever ${company.slug}`,
  );
  return data.map((job) => ({
    externalId: job.id,
    title: job.text,
    company: company.company,
    location: job.categories?.location || "",
    url: job.hostedUrl,
    description: [
      job.descriptionPlain,
      ...(job.lists || []).map((l) => `${l.text}: ${stripHtml(l.content)}`),
      job.additionalPlain,
    ]
      .filter(Boolean)
      .join("\n"),
    platform: "lever",
  }));
};

const fetchAshby = async (company) => {
  const data = await getJson(
    `https://api.ashbyhq.com/posting-api/job-board/${company.slug}`,
    `Ashby ${company.slug}`,
  );
  return data.jobs.map((job) => ({
    externalId: job.id,
    title: job.title,
    company: company.company,
    location: job.location || "",
    url: job.jobUrl,
    description: job.descriptionPlain || stripHtml(job.descriptionHtml),
    platform: "ashby",
  }));
};

const fetchers = {
  greenhouse: fetchGreenhouse,
  lever: fetchLever,
  ashby: fetchAshby,
};

export const fetchAllJobs = async () => {
  const results = await Promise.allSettled(
    companies.map((company) => {
      const fetcher = fetchers[company.platform];
      if (!fetcher) {
        return Promise.reject(
          new Error(`Unknown platform: ${company.platform}`),
        );
      }
      return fetcher(company);
    }),
  );

  const jobs = [];
  results.forEach((result, i) => {
    if (result.status === "fulfilled") {
      jobs.push(...result.value);
    } else {
      console.warn(`Skipped ${companies[i].company}: ${result.reason.message}`);
    }
  });

  console.log(`Fetched ${jobs.length} jobs from ${companies.length} companies`);
  return jobs;
};

export const saveJobs = async (jobs) => {
  try {
    if (jobs.length === 0) return 0;

    const ops = jobs.map((job) => ({
      updateOne: {
        filter: { platform: job.platform, externalId: job.externalId },
        update: { $setOnInsert: job },
        upsert: true,
      },
    }));

    const result = await Job.bulkWrite(ops, { ordered: false });
    return result.upsertedCount;
  } catch (error) {
    console.log("Error while saving jobs: ", error);
    throw error;
  }
};
