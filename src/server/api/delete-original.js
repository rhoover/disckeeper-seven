import express from "express";
import * as fs from 'node:fs/promises';
import { unlink } from 'node:fs/promises';
import path from "path";
import { log } from "node:console";
import {searchJsonDirectory} from './modules/searchdirectory.js';

const routerDelete = express.Router();

const sharedHandler = async (req, res) => {
  // for switch statements
  let endpoint = path.basename(req.path);
  // for everybody
  let jsonPath;

  // first switch to establish location of particular data files
  switch (endpoint) {
    case "deleteCourse":
      jsonPath = path.join(import.meta.dirname, '..', 'data/courses', 'courses.json');      
    break;
    case "deletePlayer":
      jsonPath = path.join(import.meta.dirname, '..', 'data/players', 'players.json');      
    break;  
    default:
    break;
  }; // end switch

  // put together particular data for later parsing
  let dataString = await fs.readFile(jsonPath, { encoding: 'utf8' });
  let dataObject = await JSON.parse(dataString);
  let ownerData =  {id: req.query.id};

  // second switch to parse particular data and make decisions
  switch (endpoint) {
    case "deleteCourse":
      searchJsonDirectory('data/courses', 'courseID', ownerData.id)
      .then(foundCourse => {
        let courseFileName = `${ownerData.id}.json`;
        unlink(`./data/courses/${courseFileName}`);
        console.log(`Successfully Deleted ${courseFileName}`);
        return res.json({message: "goodToGo"});
      });
    break;
    case "deletePlayer":
      searchJsonDirectory('data/players', 'id', ownerData.id)
      .then(foundPlayer => {
        let playerFileName = `${ownerData.id}.json`;
        unlink(`./data/players/${playerFileName}`);
        console.log(`Successfully Deleted ${playerFileName}`);
        return res.json({message: "goodToGo"});
      });      
    break;  
    default:
    break;
  }
}; // end sharedHandler

routerDelete.get(["/deleteCourse", "/deletePlayer"], sharedHandler);

export default routerDelete;