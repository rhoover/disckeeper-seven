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





// import express from "express";
// import * as fs from "node:fs/promises";
// import path from "node:path";

// const routerCreate = express.Router();
// let incomingData = req.body;

// let endpoint = path.basename(req.path);
// // for everybody
// let jsonPath;
// let hash;
// let fileName;
// let jsonData;

// function writeFile(data, path) {
//   fs.writeFile(path, data);
// };

// let sharedHandler = async (req, res) => {

//   switch (endpoint) {
//     case "createUser":
//       jsonData = JSON.stringify(incomingData, null, 2);
//       hash = incomingData.id;
//       fileName = `${hash}.json`;
//       jsonPath = path.join(import.meta.dirname, '..', 'data/users', fileName);

//       writeFile(jsonData, jsonPath);
//       return res.json({message: "success"});
      
//     case "createPlayer":
//       jsonData = JSON.stringify(incomingData, null, 2);

//       let playerHash = incomingData.id;
//       fileName = `${playerHash}.json`;
//       jsonPath = path.join(import.meta.dirname, '..', 'data/players', fileName);

//       writeFile(jsonData, jsonPath);
//       return res.json({message: "success"});

//     case "createCourse":
//       jsonData = JSON.stringify(incomingData, null, 2);

//       let courseHash = incomingData.id;
//       fileName = `${courseHash}.json`;
//       jsonPath = path.join(import.meta.dirname, '..', 'data/courses', fileName);

//       writeFile(jsonData, jsonPath);
//       return res.json({message: "success"});

//     case "createRound":      

//       jsonData = JSON.stringify(incomingData, null, 2);
//       // path with new filename creation
//       let roundHash = incomingData.id;
//       fileName = `${roundHash}.json`;
//       let jsonPath = path.join(import.meta.dirname, '..', 'data/rounds', fileName);

//       writeFile(jsonData, jsonPath);
//       return res.json({message: "success"});
//     default:
//     break;
//   }; // end switch
// }; // end sharedHandler

// routerCreate.post(["/createPlayer", "/createCourse", "/createRound", "/createUser"], sharedHandler);

// export default routerCreate;