import express from "express";
import * as fs from "node:fs/promises";
import path from "node:path";

const routerCreate = express.Router();
const DATA_DIR = path.join(import.meta.dirname, "..", "data");

// Map each endpoint to its target subfolder and primary ID field
const ENDPOINT_CONFIG = {
  signup: { folder: "users", idKey: "id" },
  createUser: { folder: "users", idKey: "id" },
  createPlayer: { folder: "players", idKey: "id" },
  createCourse: { folder: "courses", idKey: "courseID" },
  createRound: { folder: "rounds", idKey: "roundID" }
};

async function writeJsonRecord(folder, id, data) {
  if (!id || typeof id !== "string" || !/^[a-zA-Z0-9_-]+$/.test(id)) {
    throw new Error("Invalid or missing record ID.");
  }

  const dirPath = path.join(DATA_DIR, folder);
  await fs.mkdir(dirPath, { recursive: true });

  const filePath = path.join(dirPath, `${id}.json`);
  const jsonString = JSON.stringify(data, null, 2);

  // 'wx' fails immediately with error.code === 'EEXIST' if file already exists
  // await fs.writeFile(filePath, jsonString, { encoding: "utf8", flag: "wx" });
};

const sharedHandler = async (req, res) => {
  const endpoint = path.basename(req.path);
  const config = ENDPOINT_CONFIG[endpoint];

  if (!config) {
    return res.status(404).json({ error: "Unknown endpoint" });
  }

  const incomingData = req.body;
  if (!incomingData || typeof incomingData !== "object" || Array.isArray(incomingData)) {
    return res.status(400).json({ error: "Invalid JSON request body." });
  }

  const recordId = incomingData[config.idKey];

  try {
    await writeJsonRecord(config.folder, recordId, incomingData);
    return res.status(201).json({ message: "success" });
  } catch (error) {
    if (error.code === "EEXIST") {
      return res.status(409).json({ message: "exists", error: "Record already exists.", path: error.path });
    }

    console.error(`Error in ${endpoint}:`, error);
    const status = error.message.includes("Invalid or missing record ID") ? 400 : 500;
    return res.status(status).json({ error: error.message });
  }
};

// routerCreate.post(Object.keys(ENDPOINT_CONFIG), sharedHandler);
const routes = Object.keys(ENDPOINT_CONFIG).map((endpoint) => `/${endpoint}`);
routerCreate.post(routes, sharedHandler);


export default routerCreate;
