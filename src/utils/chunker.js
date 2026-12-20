export const buildChunks = (profile) => {
  try {
    if (!profile) {
      console.log("Profile not found");
      throw new Error("Profile not found");
    }

    const chunks = [];
    if (profile.summary || profile.roles.length) {
      chunks.push({
        section: "summary",
        text: `Summary: ${profile.summary}
Target roles: ${profile.roles.join(", ")}
Level: ${profile.level}`,
      });
    }

    if (profile.skills.length) {
      chunks.push({
        section: "skills",
        text: `Skills: ${profile.skills.join(", ")}`,
      });
    }

    profile.experience.forEach((exp) => {
      chunks.push({
        section: "experience",
        text: `Company: ${exp.company}, Title: ${exp.title}, Duration: ${exp.duration}, Experience: ${exp.bullets.join(", ")}`,
      });
    });

    profile.projects.forEach((project) => {
      chunks.push({
        section: "project",
        text: `Project Name: ${project.name}, Tech Stack: ${project.techStack.join(", ")}, Bullets: ${project.bullets.join(", ")}`,
      });
    });

    profile.education.forEach((edu) => {
      chunks.push({
        section: "education",
        text: `Institute: ${edu.institute}, Degree: ${edu.degree}, Year: ${edu.year}`,
      });
    });

    return chunks;
  } catch (error) {
    console.log("Error while building chunks: ", error);
    throw error;
  }
};
