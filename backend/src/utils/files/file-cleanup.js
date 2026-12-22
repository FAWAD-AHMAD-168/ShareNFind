import fs from "node:fs";

export const removeLocalFiles = (req) => {
  const files = [];

  if (req.file) files.push(req.file);
  if (req.files) {
    files.push(...(Array.isArray(req.files) ? req.files : Object.values(req.files).flat()));
  }

  for (const file of files) {
    if (file?.path) fs.rm(file.path, { force: true }, () => {});
  }
};
