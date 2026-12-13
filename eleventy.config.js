import fs from "node:fs";
import path from "node:path";

// Plugins
import eleventySass from "eleventy-sass";
import pluginRev from "eleventy-plugin-rev";
import { minify } from "terser";

// Filters
import { dateFormatter } from "./src/_eleventy/filters/date-format.js";

// Shortcodes
 import { createData } from "./src/_eleventy/shortcodes/structured-data.js";

// Utilities
import { sassOptions } from "./src/_eleventy/utilities/sassCompileOptions.js";
import { htmlMinifier } from "./src/_eleventy/utilities/minify-html.js";
import { getServiceWorkerData } from "./src/_eleventy/utilities/serviceWorkerData.js";

// to get the Google Maps key off Github
import dotenv from 'dotenv';
// import path from 'path';
dotenv.config({ path: path.resolve(process.cwd(), 'googlemaps.env.local') });

export default async function(eleventyConfig) {

  ////////////////////////////////////////////////////
  // Watch Javascript File Changes, and Minimize
  ////////////////////////////////////////////////////

  // folder to keep an eye on
  eleventyConfig.addWatchTarget("./src/js/inline/");
  // let'er rip
  eleventyConfig.addFilter("jsmin", async function (code) {
    let minified = await minify(code);
    return minified.code;
	});

  ////////////////////////////////////////////////////
  // Watch SCSS File Changes
  ////////////////////////////////////////////////////

  // Forces Eleventy to re-evaluate templates when SCSS changes
  eleventyConfig.addWatchTarget("./src/sass/");
  eleventyConfig.setWatchThrottleWaitTime(100);

  ////////////////////////////////////////////////////
  // Pass Throughs
  ////////////////////////////////////////////////////

  ['src/img', 'src/server', {'src/js/packages': 'js/packages/'}, {"src/fonts": "fonts"}, {"src/_data": "data"}].forEach(filesFromPath =>
    eleventyConfig.addPassthroughCopy(filesFromPath)
  );
  eleventyConfig.addPassthroughCopy('robots.txt');
  eleventyConfig.addPassthroughCopy('favicon.ico');
  eleventyConfig.addPassthroughCopy('manifest.webmanifest');
  eleventyConfig.addPassthroughCopy('disc-service-worker-min.js');

  ////////////////////////////////////////////////////
  // Plugins
  ////////////////////////////////////////////////////

  // revision the css filename
  eleventyConfig.addPlugin(pluginRev);
  // let eleventy handle compiling sass
  eleventyConfig.addPlugin(eleventySass, sassOptions);

  ////////////////////////////////////////////////////
  // Filters
  ////////////////////////////////////////////////////

  // date formatter...duh
  eleventyConfig.addFilter("dateFormat", dateFormatter);

  ////////////////////////////////////////////////////
  // Shortcodes
  ////////////////////////////////////////////////////

  eleventyConfig.addShortcode("stateSvg", function(name) {
    const filePath = path.join("./src/img/state-svg-opt", `${name}.svg`);
    return fs.readFileSync(filePath, "utf8");
  });

  // json-ld data creation
  eleventyConfig.addShortcode("schemaDataShortCode", createData);
  
  ////////////////////////////////////////////////////
  // Utilities
  ////////////////////////////////////////////////////

  // minify html for production build
  eleventyConfig.addTransform("htmlmin", htmlMinifier);

  //create json file for service worker
  eleventyConfig.on("eleventy.after", getServiceWorkerData);


}; // end export

export const config = {
  dir: {
    input: "src",
    output: "dist"
  },
  htmlTemplateEngine: "njk",
  templateFormats: ["html", "njk"]
};
