import * as fs from 'node:fs/promises';
import path from 'node:path';

export async function searchJsonDirectory(directory, searchKey) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const matches = [];

  for (const entry of entries) {
    if (!entry.isFile() || path.extname(entry.name).toLowerCase() !== '.json') {
      continue;
    }

    const filePath = path.join(directory, entry.name);

    try {
      const content = await fs.readFile(filePath, 'utf8');
      if (!content.trim()) continue;

      const data = JSON.parse(content);

      const isMatch = Object.entries(searchKey).every(
        ([key, value]) => data[key] === value
      );

      if (isMatch) {
        matches.push(data);
      }
    } catch (err) {
      console.warn(`Skipping invalid JSON file (${filePath}):`, err.message);
    }
  }

  return matches;
}
