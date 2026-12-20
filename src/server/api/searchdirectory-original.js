import * as fs from 'node:fs/promises';
import path from "path";
import { log } from "node:console";

 export async function searchJsonDirectory(directory, searchKey, searchValue) {
    const files = await fs.readdir(directory);
    let allFiles = [];
    for (const file of files) {
      const filePath = path.join(directory, file);
      const content = await fs.readFile(filePath, 'utf8');
      const data = JSON.parse(content);

      // Check if the key exists and matches the value
      if (data[searchKey] === searchValue) {
      // if (data[searchKey] === searchValue && data.belongsTo === searchValue) {
        allFiles.push(data);
      };
      
    }; // end for
  return allFiles;
}; // end search