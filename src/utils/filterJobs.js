const INCLUDE = [
  "intern",
  "internship",
  "trainee",
  "graduate",
  "fresher",
  "junior",
  "entry level",
  "sde 1",
  "sde i",
  "sde1",
  "engineer 1",
  "engineer i",
  "developer 1",
  "developer i",
  "new grad",
  "associate",
];

const EXCLUDE = [
  "senior",
  "sr",
  "lead",
  "staff",
  "principal",
  "manager",
  "director",
  "head",
  "architect",
  "vp",
  "president",
];

const LOCATIONS = [
  "india",
  "bangalore",
  "bengaluru",
  "hyderabad",
  "pune",
  "mumbai",
  "delhi",
  "gurgaon",
  "gurugram",
  "noida",
  "chennai",
  "remote",
];

const hasWord = (text, words) =>
  words.some((w) => new RegExp(`\\b${w}\\b`, "i").test(text));

export const filterJobs = (jobs) =>
  jobs.filter((job) => {
    const title = (job.title || "")
      .toLowerCase()
      .replace(/[-_\u2010-\u2015]/g, " ") // "SDE-1" -> "sde 1"
      .replace(/\s+/g, " ");
    const location = (job.location || "").toLowerCase();

    if (!hasWord(title, INCLUDE)) return false;
    if (hasWord(title, EXCLUDE)) return false;
    if (location && !hasWord(location, LOCATIONS)) return false;

    return true;
  });
