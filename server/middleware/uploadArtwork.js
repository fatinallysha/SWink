import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { unlink } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import multer from "multer";

const maxFileSize = 300_000_000;
// One artwork file per cart item, so this is also the largest cart.
export const maxArtworkFiles = 20;
const extensionsByMimeType = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "application/pdf": ".pdf",
  "application/postscript": ".ai",
};
export const uploadDirectory = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../../uploads",
);

mkdirSync(uploadDirectory, { recursive: true });

export const uploadArtwork = multer({
  storage: multer.diskStorage({
    destination: uploadDirectory,
    filename: (req, file, callback) => {
      callback(null, `${randomUUID()}${extensionsByMimeType[file.mimetype]}`);
    },
  }),
  limits: {
    fileSize: maxFileSize,
    files: maxArtworkFiles,
  },
  fileFilter: (req, file, callback) => {
    if (!Object.hasOwn(extensionsByMimeType, file.mimetype)) {
      const error = new Error(
        "Unsupported artwork format. Upload a JPEG, PNG, PDF, or PostScript (AI) file.",
      );
      error.code = "UNSUPPORTED_ARTWORK_TYPE";
      return callback(error);
    }

    return callback(null, true);
  },
});

export async function handleArtworkUploadError(error, req, res, next) {
  try {
    await Promise.all(
      (req.files || []).map((file) =>
        unlink(file.path).catch((cleanupError) => {
          if (cleanupError.code !== "ENOENT") throw cleanupError;
        }),
      ),
    );
  } catch (cleanupError) {
    return next(cleanupError);
  }

  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({
        message: "Artwork file must not exceed 300 MB.",
      });
    }

    if (error.code === "LIMIT_FILE_COUNT") {
      return res.status(400).json({
        message: `A quotation can have up to ${maxArtworkFiles} artwork files.`,
      });
    }

    if (error.code === "LIMIT_UNEXPECTED_FILE") {
      return res.status(400).json({
        message: "Upload artwork files using the 'artwork' field.",
      });
    }

    return res.status(400).json({ message: error.message });
  }

  if (error.code === "UNSUPPORTED_ARTWORK_TYPE") {
    return res.status(400).json({ message: error.message });
  }

  return next(error);
}
