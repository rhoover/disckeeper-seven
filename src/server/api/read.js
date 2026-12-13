import express from "express";
import * as fs from 'node:fs/promises';
import path from "path";
import { log } from "node:console";
import {searchJsonDirectory} from './modules/searchdirectory.js';

const routerRead = express.Router();

const sharedHandler = async (req, res) => {
  // for switch statements
  let endpoint = path.basename(req.path);
  // for everybody
  let jsonPath;
  // for checkCourses
  let incomingCourseData;

  // first switch to establish location of particular data files
  switch (endpoint) {
    case "checkCourses":
      jsonPath = path.join(import.meta.dirname, '..', 'data/courses', 'courses.json');
    break;
    case "existingCourses":
      jsonPath = path.join(import.meta.dirname, '..', 'data/courses', 'courses.json');
    break;
    case "checkUsers":
      // it's a blank file, but I need to provide something that's not rejected
      jsonPath = path.join(import.meta.dirname, '..', 'data/users', 'users.json');
    break;
    break;
    case "login":
      jsonPath = path.join(import.meta.dirname, '..', 'data/users', 'users.json');      
    break;
    case "existingPlayers":
      jsonPath = path.join(import.meta.dirname, '..', 'data/players', 'players.json');
    break;
    case "checkPlayers":
      jsonPath = path.join(import.meta.dirname, '..', 'data/players', 'players.json');
    break;    
    case "existingRounds":
      jsonPath = path.join(import.meta.dirname, '..', 'data/rounds', 'rounds.json');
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
    case "checkCourses":
      searchJsonDirectory('data/courses', 'courseID', ownerData.id)
      .then(foundCourse => {
        if (foundCourse.length === 0) {
          return res.json({message: "goodToGo"});
        };
        if (foundCourse.length > 0) {
          return res.json({message: 'exists'});
        };
      });
    break;
    case "existingCourses":
      searchJsonDirectory('data/courses', 'belongsTo', ownerData.id)
      .then(foundCourses => {
        return res.json({message: "allcourses", courses: foundCourses});
      });
    break;
    case "checkUsers":
      searchJsonDirectory('data/users', 'id', ownerData.id)
      .then(foundUser => {
        if (foundUser.length === 0) {
          return res.json({message: "notfound"});
        };
        if (foundUser.length > 0) {
          return res.json({message: 'found'});
        };
      });
    break;
    case "login":
      searchJsonDirectory('data/users', 'id', ownerData.id)
      .then(foundUser => {
        if (foundUser.length === 0) {
          return res.json({message: "notfound"});
        };
        if (foundUser.length > 0) {
          console.log(foundUser[0]);
          
          return res.json({message: 'found', found: foundUser[0]});
        };
      });
    break;
    case "existingPlayers":
      searchJsonDirectory('data/players', 'belongsTo', ownerData.id)
      .then(foundPlayers => {
        return res.json({message: "allplayers", players: foundPlayers});
      });
    break;
    case "checkPlayers":
      searchJsonDirectory('data/players', 'id', ownerData.id)
      .then(foundPlayer => {        
        if (foundPlayer.length === 0) {
          return res.json({message: 'ok'});
        };
        if (foundPlayer.length > 0) {
          return res.json({message: 'cant'});
        };
      });
    break;
      searchJsonDirectory('data/users', 'id', ownerData.id)
      .then(foundUser => {
        if (foundUser.length === 0) {
          return res.json({message: "notfound"});
        };
        if (foundUser.length > 0) {
          console.log(foundUser[0]);
          
          return res.json({message: 'found', found: foundUser[0]});
        };
      });
    break;
    case "existingRounds":
      searchJsonDirectory('data/rounds', 'belongsTo', ownerData.id)
      .then(foundRounds => {
        return res.json({message: "allrounds", rounds: foundRounds});
      });
    break;
    default:
    break;
  }; // end switch
}; // end sharedHandler

routerRead.get(["/checkCourses", "/login", "/existingPlayers", "/existingCourses", "/checkPlayers", "/checkUsers", "/existingRounds"], sharedHandler);

export default routerRead;