import express from "express";
import * as fs from "node:fs/promises";
import path from "node:path";

const routerCreate = express.Router();

const DATA_DIR = path.join(import.meta.dirname, "..", "data");

const ENDPOINT_FOLDERS = {
  createUser: "users",
  createPlayer: "players",
  createCourse: "courses",
  createRound: "rounds",
};

const sharedHandler = async (req, res) => {
  try {
    const endpoint = path.basename(req.path);
    const folder = ENDPOINT_FOLDERS[endpoint];

    if (!folder) {
      return res.status(404).json({ error: "Unknown endpoint" });
    };

    const incomingData = req.body;
    const jsonPath = path.join(DATA_DIR, folder, `${incomingData.id}.json`);

    await fs.writeFile(jsonPath, JSON.stringify(incomingData, null, 2), "utf8");

    return res.json({ message: "success" });
  } catch (error) {
    console.error("Create route error:", error);
    return res.status(500).json({ error: "Failed to write record" });
  }
};

const routes = Object.keys(ENDPOINT_FOLDERS).map((endpoint) => `/${endpoint}`);

routerCreate.post(routes, sharedHandler);

export default routerCreate;