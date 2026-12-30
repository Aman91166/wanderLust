const express = require("express");
const router = express.Router({mergeParams : true});
const wrapAsync = require("../utils/wrapAsync.js");
const Review = require("../models/review.js");
const Listing = require("../models/listing.js");
const {reviewValidate, isLogged, isReveiwAuthor} = require("../middleware");

const reviewController = require("../controller/review.js");

//Reviews
//post route
router.post("/",
    isLogged,
    reviewValidate,
    wrapAsync(reviewController.postRouter)
);

// reviews delete
router.delete("/:reviewId",
    isReveiwAuthor,
    wrapAsync(reviewController.deleteRouterReview));

module.exports = router;