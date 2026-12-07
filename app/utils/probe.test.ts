import { describe, expect, it } from "vitest";
import { isProbe } from "./probe.js";

describe("isProbe", () => {
  it.each([
    "/.env",
    "/.aws/credentials.bak",
    "/app/.env",
    "/config/secrets.yml",
    "/package.json",
    "/backup.sql",
    "/db.sqlite3",
    "/dump.tar.gz",
    "/wp-login.php",
    "/.kube/credentials",
  ])("turns away %s", (path) => {
    expect(isProbe(path)).toBe(true);
  });

  it.each([
    "/",
    "/tours",
    "/antioch-tour",
    "/antioch-tour/first-baptist",
    "/antioch-tour/first-baptist/map",
    "/antioch-tour/page/3",
    "/st.-james-church",
  ])("lets %s through", (path) => {
    expect(isProbe(path)).toBe(false);
  });
});
