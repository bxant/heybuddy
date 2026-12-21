/**
 * Adds to app.json what depends on the build.
 *
 * HEYBUDDY_BASE_URL serves the web export from a sub-path, such as /heybuddy for the GitHub Pages site
 * (.github/workflows/pages.yml). Leave it unset for local dev and the local copy on localhost:8090.
 */
module.exports = ({ config }) => {
  const baseUrl = process.env.HEYBUDDY_BASE_URL;
  if (!baseUrl) return config;
  return { ...config, experiments: { ...config.experiments, baseUrl } };
};
