import multer from "multer";

const allowedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(_req, file, callback) {
    if (!allowedMimeTypes.has(file.mimetype)) {
      const error = new Error("Only JPG, PNG and WEBP prescription images are supported.");
      error.status = 400;
      return callback(error);
    }
    callback(null, true);
  },
});

export const uploadPrescription = upload.single("prescription");

export function validatePrescriptionImage(req, res, next) {
  if (!req.file) return next();

  const { buffer, mimetype } = req.file;
  let valid = false;

  if (mimetype === "image/jpeg") {
    valid = buffer.length >= 3 &&
      buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  } else if (mimetype === "image/png") {
    valid = buffer.length >= 8 &&
      buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  } else if (mimetype === "image/webp") {
    valid = buffer.length >= 12 &&
      buffer.toString("ascii", 0, 4) === "RIFF" &&
      buffer.toString("ascii", 8, 12) === "WEBP";
  }

  if (!valid) {
    return res.status(400).json({
      error: {
        code: "INVALID_IMAGE",
        message: "The uploaded file does not match a valid JPG, PNG or WEBP image.",
      },
    });
  }

  next();
}
