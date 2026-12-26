import express from "express";
import * as fs from "node:fs/promises";
import path from "node:path";

const routerDelete = express.Router();
const DATA_DIR = path.join(import.meta.dirname, "..", "data");

// Map each delete endpoint to its subfolder
const ENDPOINT_FOLDERS = {
  deleteCourse: "courses",
  deletePlayer: "players",
  deleteRound: "rounds",
};

async function deleteJsonRecord(folder, id) {
  // Prevent path traversal by allowing only safe ID characters
  if (!id || typeof id !== "string" || !/^[a-zA-Z0-9_-]+$/.test(id)) {
    throw new Error("Invalid or missing record ID.");
  }

  const filePath = path.join(DATA_DIR, folder, `${id}.json`);

  try {
    await fs.unlink(filePath);
    return true;
  } catch (err) {
    if (err.code === "ENOENT") {
      return false; // File was already missing
    }
    throw err;
  }
}

const sharedHandler = async (req, res) => {
  const endpoint = path.basename(req.path);
  const folder = ENDPOINT_FOLDERS[endpoint];

  if (!folder) {
    return res.status(404).json({ error: "Unknown endpoint" });
  }

  const recordId = req.query.id;

  try {
    const deleted = await deleteJsonRecord(folder, recordId);

    if (!deleted) {
      return res.status(404).json({ message: "notfound", error: "Record not found." });
    }

    console.log(`Successfully deleted ${folder}/${recordId}.json`);
    return res.json({ message: "goodToGo" });
  } catch (error) {
    console.error(`Error in ${endpoint}:`, error);
    const status = error.message.includes("Invalid or missing record ID") ? 400 : 500;
    return res.status(status).json({ error: error.message });
  }
};

// Kept .get to match your current frontend calls (consider .delete later if updating client)
// routerDelete.get(Object.keys(ENDPOINT_FOLDERS).map((endpoint) => `/${endpoint}`), sharedHandler);

const routes = Object.keys(ENDPOINT_FOLDERS).map((endpoint) => `/${endpoint}`);

routerDelete.get(routes, sharedHandler);

export default routerDelete;
