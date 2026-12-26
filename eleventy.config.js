module.exports = function (config) {
  config.addNunjucksAsyncShortcode("responsive", require("./responsive-images"));
  config.addWatchTarget("src/styles");
  config.amendLibrary("njk", (environment) => {
    config.on("eleventy.before", () => environment.invalidateCache());
  });
  config.addPassthroughCopy("src/fonts/MedeoSans*.woff2");
  config.addPassthroughCopy("src/projects/**/*.css");
  config.addPassthroughCopy({ "src/styles/home.css": "home.css", "src/styles/style.css": "style.css" });
  for (const dir of ["assets", "scripts"]) {
    config.addPassthroughCopy({ ["src/" + dir]: "." });
  }
  return {
    dir: { input: "src", includes: "includes", output: "_site" },
    htmlTemplateEngine: "njk"
  };
};
