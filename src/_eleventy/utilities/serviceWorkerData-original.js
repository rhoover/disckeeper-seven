import fs from 'fs';
import path from 'path';

function getServiceWorkerData() {
  let foldersToInclude = [ 'css', 'fonts', 'img/home', 'img/dk-icns' ];
  
  // only html from root
  let filesToInclude = fs.readdirSync('dist').filter(function(file) {
    return path.extname(file) === '.html';
  });

  filesToInclude.push('/img/discoring-logo.webp');

  // add webmanifest to array
  filesToInclude.push('/manifest.webmanifest');

  // add me :)
  filesToInclude.push('/img/moosedog-logo.png');

  // go through each endpoint folder to extract each file with file-path to stuff into final array
  // this is the main stuff, consider it partial offline capable
  foldersToInclude.forEach((folder) => {
    let tempFolder = fs.readdirSync('dist/' + folder);
    tempFolder.forEach((file) => {
        filesToInclude.push('/' + folder + '/' + file);
    });
  });

  // write file containing array of files with their path
  fs.writeFileSync(
    'dist/service-worker-data.json',
    JSON.stringify(filesToInclude)
  )
};

export { getServiceWorkerData };