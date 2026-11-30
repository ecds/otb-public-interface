// Paths scanners try when looking for leaked config, dumps and dotfiles.
// Tour and stop slugs never start with a dot or end in these extensions.
const PROBE_EXTENSIONS =
  /\.(ya?ml|json|jsonc|env|ini|conf|config|sql|sqlite3?|bak|old|log|tar|gz|zip|php|aspx?|jsp|cgi|py|rb|sh|xml|toml|pem|key)$/i;

export const isProbe = (path) =>
  path.split("/").some((segment) => segment.startsWith(".")) ||
  PROBE_EXTENSIONS.test(path);
