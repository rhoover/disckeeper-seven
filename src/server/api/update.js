import express from "express";
import * as fs from 'node:fs/promises';
import path from "path";
import { clear, log } from "node:console";
import {searchJsonDirectory} from './modules/searchdirectory.js';

const routerUpdate = express.Router();

const sharedHandler = async (req, res) => {
  // for switch statements
  let endpoint = path.basename(req.path);
  // for everybody
  let jsonPath;
  let updatedDataString;
  let fileName;

  // first switch to establish location of particular data files
  switch (endpoint) {
    case "updateCourse":
      jsonPath = path.join(import.meta.dirname, '..', 'data/courses', 'courses.json');      
    break;
    case "updatePrimary":
      jsonPath = path.join(import.meta.dirname, '..', 'data/users', 'users.json');      
    break;  
    default:
    break;
  }; // end switch

  // put together particular data for later parsing
  let dataString = await fs.readFile(jsonPath, { encoding: 'utf8' });
  let dataObject = await JSON.parse(dataString);
  let incomingData = req.body;
  
  // second switch to parse particular data and make decisions
  switch (endpoint) {
    case "updateCourse":
      searchJsonDirectory('data/courses', 'courseID', incomingData.courseID)
      .then(foundCourse => {
        
        foundCourse[0].roundsScored++;

        updatedDataString = JSON.stringify(foundCourse[0], null, 2);

        fileName = `${foundCourse[0].courseID}.json`;
        let courseJsonPath = path.join(import.meta.dirname, '..', 'data/courses', fileName);

        fs.writeFile(courseJsonPath, updatedDataString);
      });
      
    break;
    case "updatePrimary":
      searchJsonDirectory('data/users', 'id', incomingData.id)
      .then(foundUser => {

        updatedDataString = JSON.stringify(incomingData, null, 2);

        // incoming player data already has courses played array updated, so will replace existing with new
        fileName = `${foundUser[0].id}.json`;
        let userJsonPath = path.join(import.meta.dirname, '..', 'data/users', fileName);

        fs.writeFile(userJsonPath, updatedDataString);
      });

    break;  
    default:
    break;
  }

}; // end sharedHandler

routerUpdate.put(["/updateCourse", "/updatePrimary"], sharedHandler);

export default routerUpdate;