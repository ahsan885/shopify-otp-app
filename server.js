require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const path = require("path");

const otpRoutes = require("./routes/otp");
const draftRoutes = require("./routes/draftOrder");

const app = express();
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public")));

// Routes
app.use("/otp", otpRoutes);
app.use("/draft", draftRoutes);

// Serve popup.html
app.get("/popup", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "popup.html"));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
