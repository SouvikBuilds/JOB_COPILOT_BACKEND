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
    const title = (job.title || "").toLowerCase();
    const location = (job.location || "").toLowerCase();

    if (!hasWord(title, INCLUDE)) return false;
    if (hasWord(title, EXCLUDE)) return false;
    if (location && !hasWord(location, LOCATIONS)) return false;

    return true;
  });
