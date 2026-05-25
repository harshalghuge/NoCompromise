const express = require("express");
const fs = require("fs");
const multer = require("multer");
const path = require("path");

const { identifyProductFromImage } = require("../services/ai/openrouter.service.js");
const { searchProducts } = require("../services/search/serpapi.service.js");

const router = express.Router();

const uploadDir = path.join(__dirname, "..", "uploads");





fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const safeName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, safeName);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image files are allowed"));
    }

    cb(null, true);
  },
});

router.post("/upload", upload.single("image"), async (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({ message: "Please upload an image" });
  }

  const tempPath = req.file.path;

  res.on("finish", () => {
    fs.unlink(tempPath, (error) => {
      if (error) {
        console.error("Could not delete temp upload:", error.message);
      }
    });
  });

  try {
    const productDetails = await identifyProductFromImage(
      tempPath,
      req.file.mimetype
    );
    
    const listings = await searchProducts(
          productDetails.searchQuery
    );


    res.json({
      message: "Image analyzed successfully",
      productDetails,
      file: {
        originalName: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
      },

      success: true,
      product: productDetails,
      listings,
    });
  } catch (error) {
    next(error);
  }

  
});

router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    return res.status(400).json({ message: error.message });
  }

  res.status(error.statusCode || 400).json({ message: error.message || "Upload failed" });
});

module.exports = router;
