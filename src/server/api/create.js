import express from "express";
import * as fs from "node:fs/promises";
import path from "node:path";

const routerCreate = express.Router();
let incomingData = req.body;

let endpoint = path.basename(req.path);
// for everybody
let jsonPath;
let hash;
let fileName;
let jsonData;

function writeFile(data, path) {
  fs.writeFile(path, data);
};

switch (endpoint) {
  case "createUser":
    jsonData = JSON.stringify(incomingData, null, 2);
    hash = incomingData.id;
    fileName = `${hash}.json`;
    jsonPath = path.join(import.meta.dirname, '..', 'data/users', fileName);

    writeFile(jsonData, jsonPath);
    return res.json({message: "success"});
    
    case "createPlayer":

  default:
    break;
}









routerCreate.post(["/signup", "/createPlayer", "/createCourse", "/createRound", "/createUser"], sharedHandler);

export default routerCreate;