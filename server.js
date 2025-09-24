// Import required libraries
const express = require("express");
const mongoose = require("mongoose");
const shortid = require("shortid");

// Create an Express app
const app = express();
app.use(express.json()); // so we can read JSON data from requests

// Connect to MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/urlShortener", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

mongoose.connection.once("open", () => {
  console.log("✅ Connected to MongoDB");
});

// Create a schema (like a blueprint for our data)
const urlSchema = new mongoose.Schema({
  originalUrl: String,
  shortCode: String,
});

// Create a model (object that talks to DB)
const Url = mongoose.model("Url", urlSchema);

// ---------------- ROUTES ---------------- //

// 1) Create a short URL
app.post("/shorten", async (req, res) => {
  const { originalUrl } = req.body;

  // generate short code
  const shortCode = shortid.generate();

  // save to DB
  const newUrl = new Url({ originalUrl, shortCode });
  await newUrl.save();

  // send back the short URL
  res.json({ shortUrl: `http://localhost:3000/${shortCode}` });
});

// 2) Redirect short URL -> original URL
app.get("/:shortCode", async (req, res) => {
  const { shortCode } = req.params;

  const url = await Url.findOne({ shortCode });

  if (url) {
    res.redirect(url.originalUrl);
  } else {
    res.status(404).json({ error: "Short URL not found" });
  }
});

// Start the server
app.listen(3000, () => {
  console.log("🚀 Server is running on http://localhost:3000");
});
