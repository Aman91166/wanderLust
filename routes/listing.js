const express = require("express");
const router = express.Router();
const Listing = require("../models/listing.js");
const wrapAsync = require("../utils/wrapAsync.js");
const {isLogged, isOwner, validationSchema} = require("../middleware.js");
const listingController = require("../controller/listing.js");
const multer = require("multer");
const {storage} = require("../cloudinary.js");
const upload = multer({storage: storage});


router
    .route("/")
    .get(wrapAsync(listingController.index))
    .post(isLogged, upload.single('listing[image][url]'), validationSchema, wrapAsync(listingController.createRouter));
    

//New Route
router.get("/new",isLogged, listingController.newRouter );


router
    .route("/:id")
    .get(wrapAsync(listingController.showRouters))
    .put(isLogged,
        isOwner, 
        upload.single('listing[image][url]'),
        validationSchema ,
        wrapAsync(listingController.updateRouter))
    .delete(
        isLogged,
        isOwner,
        wrapAsync(listingController.deleteRouter));

//Edit
router.get("/:id/edit", 
    isLogged,
    isOwner,
    wrapAsync(listingController.editRouter));

module.exports = router;