import fs from 'node:fs';
import path from 'node:path';

// function getServiceWorkerData(outputDir = 'dist') {
function getServiceWorkerData({dir} = {}) {
  const outputDir = dir?.ouutput || 'dist';
  
  const foldersToInclude = ['css', 'fonts', 'img/home', 'img/dk-icns'];
  const extraFiles = [
    '/img/discoring-logo.webp',
    '/manifest.webmanifest',
    '/img/moosedog-logo.png',
  ];

  const filesToInclude = new Set();

  // 1. Root HTML pages (plus '/' for index.html)
  for (const entry of fs.readdirSync(outputDir, { withFileTypes: true })) {
    if (entry.isFile() && path.extname(entry.name) === '.html') {
      filesToInclude.add(`/${entry.name}`);
      if (entry.name === 'index.html') {
        filesToInclude.add('/');
      };
    };
  };

  // 2. Verified standalone files
  for (const file of extraFiles) {
    if (fs.existsSync(path.join(outputDir, file))) {
      filesToInclude.add(file);
    } else {
      console.warn(`[SW] Missing file skipped: ${file}`);
    };
  };

  // 3. Asset folders (ignoring hidden files & CSS source maps)
  for (const folder of foldersToInclude) {
    const folderPath = path.join(outputDir, folder);
    if (!fs.existsSync(folderPath)) continue;

    for (const entry of fs.readdirSync(folderPath, { withFileTypes: true })) {
      const isValidFile =
        entry.isFile() &&
        !entry.name.startsWith('.') &&
        !entry.name.endsWith('.map');

      if (isValidFile) {
        filesToInclude.add(path.posix.join('/', folder, entry.name));
      };
    };
  };

  fs.writeFileSync(
    path.join(outputDir, 'service-worker-data.json'),
    JSON.stringify(Array.from(filesToInclude), null, 2)
  );
}

export { getServiceWorkerData };