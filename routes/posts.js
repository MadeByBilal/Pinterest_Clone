// models/Post.js
const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
  {
    imgText: {
      type: String,
      required: true,
    },
    image: {
      type: String,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    createdAt: {
      type: Date,
      default: Date.now, // auto sets to the current date and time
    },
    likes: {
      type: Array,
      default: [], // initial likes count is 0
    },
  },
  {
    timestamps: true, // automatically adds createdAt and updatedAt fields
  }
);

module.exports = mongoose.model("Post", postSchema);
