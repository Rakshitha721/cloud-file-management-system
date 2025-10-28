const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const cors = require("cors");
const verifyToken = require("./middleware/authMiddleware");
const fileUpload = require("express-fileupload"); // ✅ added

dotenv.config();
connectDB();

const app = express();
app.use(express.json());
app.use(cors());
app.use(fileUpload()); // ✅ added

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/files", require("./routes/fileRoutes"));

app.get("/", (req, res) => {
  res.send("🚀 Cloud File Management API is running...");
});
app.use(express.static("frontend"));


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
