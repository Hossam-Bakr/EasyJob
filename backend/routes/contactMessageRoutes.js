const express = require("express");
const contactMessageController = require("../controllers/contactMessageController");
const authController = require("../controllers/authController");
const router = express.Router();

router.use(authController.protect, authController.restrictTo("admin"));

router.route("/").get(contactMessageController.getAllContactMessages);

router
  .route("/:id")
  .get(contactMessageController.getContactMessage)
  .delete(contactMessageController.deleteContactMessage);

module.exports = router;
