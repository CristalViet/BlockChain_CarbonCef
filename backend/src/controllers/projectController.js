import { Project } from "../models/Project.js";

export const listProjects = async (_req, res) => {
  try {
    const projects = await Project.find({});
    res.json(projects);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Unable to fetch projects" });
  }
};

