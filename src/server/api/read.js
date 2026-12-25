import express from "express";
import path from "node:path";
import { searchJsonDirectory } from "./modules/searchdirectory.js";

const routerRead = express.Router();

// Resolve the data folder reliably relative to this file
const DATA_DIR = path.join(import.meta.dirname, "..", "data");

const sharedHandler = async (req, res) => {
  const endpoint = path.basename(req.path);
  const incomingID = req.query.id;

  if (!incomingID) {
    return res.status(400).json({ error: "Missing required 'id' query parameter." });
  }

  try {
    switch (endpoint) {
      case "checkCourses": {
        // they should all be {belongsTo: incomingID} or whatever the filter is so new searchjsondirectory handles things
        const found = await searchJsonDirectory(path.join(DATA_DIR, "courses"), {id: incomingID});
        return res.json({ message: found.length === 0 ? "goodToGo" : "exists" });
      }

      case "existingCourses": {
        const courses = await searchJsonDirectory(path.join(DATA_DIR, "courses"), {belongsTo: incomingID});
        return res.json({ message: "allcourses", courses });
      }

      case "checkUsers": {
        const found = await searchJsonDirectory(path.join(DATA_DIR, "users"), {id: incomingID});
        return res.json({ message: found.length === 0 ? "notfound" : "found" });
      }

      case "login": {
        const found = await searchJsonDirectory(path.join(DATA_DIR, "users"), {id: incomingID});
        if (found.length === 0) {
          return res.json({ message: "notfound" });
        }
        return res.json({ message: "found", found: found[0] });
      }

      case "existingPlayers": {
        const players = await searchJsonDirectory(path.join(DATA_DIR, "players"), {belongsTo: incomingID});
        return res.json({ message: "allplayers", players });
      }

      case "checkPlayers": {
        const found = await searchJsonDirectory(path.join(DATA_DIR, "players"), {id: incomingID});
        return res.json({ message: found.length === 0 ? "ok" : "cant" });
      }

      case "existingRounds": {
        const rounds = await searchJsonDirectory(path.join(DATA_DIR, "rounds"), {belongsTo: incomingID});
        return res.json({ message: "allrounds", rounds });
      }

      default:
        return res.status(404).json({ error: "Unknown endpoint" });
    }
  } catch (error) {
    console.error(`Error in ${endpoint}:`, error);
    return res.status(500).json({ error: "Internal server error", details: error.message });
  }
};

routerRead.get(
  [
    "/checkCourses",
    "/login",
    "/existingPlayers",
    "/existingCourses",
    "/checkPlayers",
    "/checkUsers",
    "/existingRounds",
  ],
  sharedHandler
);

export default routerRead;
