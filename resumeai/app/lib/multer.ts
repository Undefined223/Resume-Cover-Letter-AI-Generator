import multer from "multer";
import { join } from "path";
import { tmpdir } from "os";

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, join(tmpdir(), "resumeai-uploads"));
  },
  filename: (req, file, cb) => {
    const ext = file.originalname.split(".").pop();
    cb(null, `resume-${Date.now()}.${ext}`);
  },
});

export const upload = multer({ storage });
