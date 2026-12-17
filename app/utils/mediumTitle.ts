import type { TTourMedium } from "~/types";

// A medium's title, or empty when it's only the name of the uploaded file.
// Media from Open Geographies come without a filename, so there a title counts
// as one when it's a single word written like a file's: "Fork-Chapel-4",
// "DSC_8268" or "GAD56171", but not "Communion" or "1936".
export const mediumTitle = ({
  title,
  filename,
}: Pick<TTourMedium, "title" | "filename">) => {
  const words = title?.trim() ?? "";
  const isFilename = filename
    ? words === filename || words === filename.replace(/\.[^.]+$/, "")
    : /^\S+$/.test(words) && /[-_]|[a-z]\d/i.test(words);
  return isFilename ? "" : words;
};
