// Import required modules
var express = require("express");
var router = express.Router();
const usermodel = require("./users"); // User model
const postmodel = require("./posts"); // Post model
const passport = require("passport");
const upload = require("./multer"); // Multer config for file uploads

// Passport Local Strategy setup
const localstrategy = require("passport-local");
passport.use(new localstrategy(usermodel.authenticate()));

// ------------------- HOME ROUTE -------------why t------ //
router.get("/home", function (req, res, next) {
  res.render("home");
});

// ------------------- PROFILE PICTURE UPLOAD ------------------- //
// Uploading profile picture
router.post(
  "/upload",
  isLoggedIn,
  upload.single("image"),
  async (req, res, next) => {
    try {
      const finduser = await usermodel.findOne({
        username: req.session.passport.user,
      });

      if (!finduser) {
        return res.status(404).send("User not found!");
      }

      finduser.images = req.file.filename;
      await finduser.save();

      res.redirect("/profile");
    } catch (err) {
      console.error("Error in /upload route:", err);
      next(err); // Pass the error to the error handler
    }
  }
);

// ------------------- PROFILE PAGE ------------------- //
// Loads user profile with their posts
router.get("/profile", isLoggedIn, async (req, res) => {
  const finduser = await usermodel
    .findOne({
      username: req.session.passport.user,
    })
    .populate("posts"); // Fetch associated posts

  res.render("profile", { finduser });
});

// ------------------- REGISTER ROUTES ------------------- //
router.get("/register", (req, res) => {
  res.render("register"); // Render the registration page
});

router.post("/register", async (req, res, next) => {
  // Create a new user object (not yet registered)
  const userdata = new usermodel({
    username: req.body.username,
    email: req.body.email,
    fullName: req.body.fullName,
  });

  // Register the user with hashed password
  await usermodel.register(userdata, req.body.password);

  // Log the user in after registration
  passport.authenticate("local")(req, res, function () {
    res.redirect("/profile");
  });
});

// ------------------- LOGIN ROUTES ------------------- //
router.get("/login", function (req, res, next) {
  res.render("login", { error: req.flash("error") }); // Render login with flash error (if any)
});

router.post(
  "/login",
  passport.authenticate("local", {
    successRedirect: "/profile", // If success, go to profile
    failureRedirect: "/login", // If failed, stay on login page
    failureFlash: true,
  }),
  function (req, res) {}
);

// ------------------- LOGOUT ROUTE ------------------- //
router.get("/logout", function (req, res, next) {
  req.logout(function (err) {
    if (err) {
      return next(err);
    }
    res.redirect("/home"); // Redirect to home after logout
  });
});

// ------------------- AUTH MIDDLEWARE ------------------- //
// Protect routes by checking if user is logged in
function isLoggedIn(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect("/home");
}

// ------------------- FEED PAGE ------------------- //
router.get("/feed", function (req, res) {
  res.render("feed");
});

// ------------------- POST UPLOAD ROUTE ------------------- //
// This handles uploading posts (images + caption)
router.post(
  "/upload-2",
  isLoggedIn,
  upload.single("file"), // Expecting a field named 'file'
  async (req, res) => {
    // If no file is selected, send error
    if (!req.file) {
      return res.status(400).send("No files were uploaded!.");
    }

    // Find the logged-in user
    const user = await usermodel.findOne({
      username: req.session.passport.user,
    });

    // Create a new post with uploaded image and caption
    const post = await postmodel.create({
      image: req.file.filename,
      imgText: req.body.filecaption,
      user: user._id,
    });

    // Push the post ID to user's posts array
    user.posts.push(post._id);
    await user.save();

    // Redirect to profile to see the new post
    res.redirect("/profile");
  }
);

// ------------------- EXPORT ROUTER ------------------- //
module.exports = router;
