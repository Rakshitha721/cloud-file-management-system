const path = require("path");
const fs = require("fs");
const File = require("../models/File");
const { s3, isLocalMode } = require("../config/s3"); // ✅ Import config for AWS/Local switch

/**
 * 📤 Upload a file (supports both Local + AWS S3)
 */
exports.uploadFile = async (req, res) => {
  try {
    console.log("📥 Step 1: Upload endpoint hit");

    // Validation: check for file presence
    if (!req.files || !req.files.file) {
      console.log("⚠️ Step 2: No file received");
      return res.status(400).json({ message: "No file uploaded" });
    }

    const file = req.files.file;

    // ========== 🌐 LOCAL MODE ==========
    if (isLocalMode) {
      const uploadPath = path.join(__dirname, "../uploads", file.name);
      console.log("📂 Step 3 (Local): Upload path →", uploadPath);

      file.mv(uploadPath, async (err) => {
        if (err) {
          console.error("❌ Step 4: Error moving file →", err);
          return res.status(500).json({ error: "File upload failed" });
        }

        console.log("✅ Step 5: File moved successfully (Local)");

        // Save metadata to MongoDB
        const newFile = await File.create({
          filename: file.name,
          fileUrl: `/uploads/${file.name}`,
          uploadedBy: req.user.id,
        });

        console.log("✅ Step 6: File record saved in MongoDB");

        return res.status(201).json({
          message: "✅ File uploaded successfully (Local Mode)",
          file: newFile,
        });
      });
    }

    // ========== ☁️ AWS S3 MODE ==========
    else {
      console.log("🌐 Step 3 (AWS): Uploading to S3...");

      const params = {
        Bucket: process.env.AWS_BUCKET_NAME,
        Key: `uploads/${Date.now()}_${file.name}`, // unique filename
        Body: file.data,
      };

      const s3Upload = await s3.upload(params).promise();
      console.log("✅ Step 4: File uploaded to AWS S3 →", s3Upload.Location);

      const newFile = await File.create({
        filename: file.name,
        fileUrl: s3Upload.Location,
        uploadedBy: req.user.id,
      });

      console.log("✅ Step 5: File metadata saved in MongoDB");

      return res.status(201).json({
        message: "✅ File uploaded successfully to AWS S3",
        file: newFile,
      });
    }
  } catch (error) {
    console.error("💥 Step 7: Catch block error →", error);
    return res.status(500).json({ error: error.message });
  }
};

/**
 * 📜 List all files uploaded by current user
 */
exports.listFiles = async (req, res) => {
  try {
    console.log("📂 List files called by:", req.user.id);

    const files = await File.find({ uploadedBy: req.user.id }).sort({
      createdAt: -1,
    });

    console.log(`✅ Fetched ${files.length} files`);

    return res.status(200).json({ count: files.length, files });
  } catch (error) {
    console.error("💥 Error fetching files →", error);
    return res.status(500).json({ error: error.message });
  }
};

/**
 * 🗑 Delete file (supports Local + AWS)
 */
exports.deleteFile = async (req, res) => {
  try {
    const file = await File.findById(req.params.id);
    if (!file) {
      console.log("⚠️ File not found:", req.params.id);
      return res.status(404).json({ message: "File not found" });
    }

    // Delete from storage (local or AWS)
    if (isLocalMode) {
      const filePath = path.join(__dirname, "../uploads", file.filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log("🗑 Deleted local file:", file.filename);
      }
    } else {
      const params = {
        Bucket: process.env.AWS_BUCKET_NAME,
        Key: `uploads/${file.filename}`,
      };
      await s3.deleteObject(params).promise();
      console.log("🗑 Deleted from AWS S3:", file.filename);
    }

    // Remove record from MongoDB
    await file.deleteOne();
    console.log("✅ File record deleted from DB");

    return res.status(200).json({ message: "✅ File deleted successfully" });
  } catch (error) {
    console.error("💥 Error deleting file →", error);
    return res.status(500).json({ error: error.message });
  }
};
