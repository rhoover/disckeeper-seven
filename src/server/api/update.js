import express from "express";
import * as fs from "node:fs/promises";
import path from "node:path";

const routerUpdate = express.Router();
const DATA_DIR = path.join(import.meta.dirname, "..", "data");

async function readJsonRecord(folder, id) {
  if (!id || typeof id !== "string" || !/^[a-zA-Z0-9_-]+$/.test(id)) {
    return null;
  }

  const filePath = path.join(DATA_DIR, folder, `${id}.json`);

  try {
    const content = await fs.readFile(filePath, "utf8");
    return content.trim() ? { filePath, data: JSON.parse(content) } : null;
  } catch (err) {
    if (err.code === "ENOENT") return null;
    throw err;
  }
}

const sharedHandler = async (req, res) => {
  const endpoint = path.basename(req.path);
  const incomingData = req.body;

  if (!incomingData || typeof incomingData !== "object" || Array.isArray(incomingData)) {
    return res.status(400).json({ error: "Invalid JSON request body." });
  }

  try {
    switch (endpoint) {
      case "updateCourse": {
        const record = await readJsonRecord("courses", incomingData.courseID);
        if (!record) {
          return res.status(404).json({ message: "notfound", error: "Course not found." });
        }

        // Safely increment roundsScored even if the field wasn't initialized yet
        record.data.roundsScored = (Number(record.data.roundsScored) || 0) + 1;

        await fs.writeFile(record.filePath, JSON.stringify(record.data, null, 2), "utf8");
        return res.json({ message: "success", course: record.data });
      }

      case "updatePrimary": {
        const record = await readJsonRecord("users", incomingData.id);
        if (!record) {
          return res.status(404).json({ message: "notfound", error: "User not found." });
        }

        // Replace existing user record with updated incoming data
        await fs.writeFile(record.filePath, JSON.stringify(incomingData, null, 2), "utf8");
        return res.json({ message: "success", user: incomingData });
      }

      default:
        return res.status(404).json({ error: "Unknown endpoint" });
    }
  } catch (error) {
    console.error(`Error in ${endpoint}:`, error);
    return res.status(500).json({ error: "Internal server error", details: error.message });
  }
};

routerUpdate.put(["/updateCourse", "/updatePrimary"], sharedHandler);

export default routerUpdate;
