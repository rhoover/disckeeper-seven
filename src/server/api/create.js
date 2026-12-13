import express from "express";
import { log } from "node:console";
import * as fs from 'node:fs/promises';
import path from "path";
// import routerRead from "./read";

const routerCreate = express.Router();

const sharedHandler = async (req, res) => {
  // for switch statements
  let endpoint = path.basename(req.path);
  // for everybody
  let jsonPath;
  let updatedDataString;
  let fileName;

  // first switch to establish location of particular data files
  switch (endpoint) {
    case "createUser":
      jsonPath = path.join(import.meta.dirname, '..', 'data/users', 'users.json');
    break;
    case "createPlayer":
      jsonPath = path.join(import.meta.dirname, '..', 'data/players', 'players.json');
    break;
    case "createCourse":
      jsonPath = path.join(import.meta.dirname, '..', 'data/courses', 'courses.json');
    break;
    case "createRound":
      jsonPath = path.join(import.meta.dirname, '..', 'data/rounds', 'rounds.json');
    break;
    default:
    break;
  }; // end switch
  
  // put together particular data as defined in above switch for later parsing
  let dataString = await fs.readFile(jsonPath, { encoding: 'utf8' });
  let dataObject = await JSON.parse(dataString);
  let incomingData = req.body;
  
  // second switch to parse particular data and make decisions
  switch (endpoint) {
    case "createUser":
      updatedDataString = JSON.stringify(incomingData, null, 2);

      let userHash = incomingData.id;
      fileName = `${userHash}.json`;
      let userJsonPath = path.join(import.meta.dirname, '..', 'data/users', fileName);

      fs.writeFile(userJsonPath, updatedDataString);
      return res.json({message: "success"});
    break;
    case "createPlayer":
      updatedDataString = JSON.stringify(incomingData, null, 2);

      let playerHash = incomingData.id;
      fileName = `${playerHash}.json`;
      let playerJsonPath = path.join(import.meta.dirname, '..', 'data/players', fileName);

      fs.writeFile(playerJsonPath, updatedDataString);
      return res.json({message: "success"});
    break;
    case "createCourse":
      updatedDataString = JSON.stringify(incomingData, null, 2);

      let courseHash = incomingData.courseID;
      fileName = `${courseHash}.json`;
      let courseJsonPath = path.join(import.meta.dirname, '..', 'data/courses', fileName);

      fs.writeFile(courseJsonPath, updatedDataString);
      return res.json({message: "success"});
    break;
    case "createRound":      

      updatedDataString = JSON.stringify(incomingData, null, 2);
      // path with new filename creation
      let roundHash = incomingData.roundID;
      fileName = `${roundHash}.json`;
      let roundJsonPath = path.join(import.meta.dirname, '..', 'data/rounds', fileName);

      fs.writeFile(roundJsonPath, updatedDataString);
      return res.json({message: "success"});
    break;
    default:
    break;
  }; // end switch
}; // end sharedHandler

routerCreate.post(["/signup", "/createPlayer", "/createCourse", "/createRound", "/createUser"], sharedHandler);

export default routerCreate;