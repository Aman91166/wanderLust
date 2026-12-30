const Listing = require("../models/listing");
const  mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;

const geocodingClient = mbxGeocoding({ accessToken: mapToken});

module.exports.index = async (req, res) => {

    let { category } = req.query;

    let allListings;

    if (category) {
        allListings = await Listing.find({
            category: category
        });
    } else {
        allListings = await Listing.find({});
    }
    res.render("./listings/index.ejs", {allListings});
};

module.exports.newRouter = (req, res) => {
    const categories = Listing.schema.path("category").enumValues;
    res.render("./listings/new.ejs", { categories });
};

module.exports.showRouters = async (req, res) => {
    
    let {id} = req.params;
    const listing = await Listing.findById(id)
    .populate({path : "reviews",
        populate : {
            path : "author",
        },
    })
    .populate("owner");
    if(!listing){
        req.flash("error", "Listing you requested doesn't exist!");
        return res.redirect("/listings");
    }

    let respose = await geocodingClient.forwardGeocode({
        query: listing.location,
        limit: 1,
    })
      .send();

    listing.geometry = respose.body.features[0].geometry;
    await listing.save();

    res.render("./listings/show.ejs", { listing });
};

module.exports.createRouter = async (req, res, next) => {
    let respose = await geocodingClient.forwardGeocode({
        query: req.body.listing.location,
        limit: 1,
    })
      .send();

    let url = req.file.path;
    let filename = req.file.filename;
   
    const newListing = new Listing(req.body.listing);


    newListing.owner = req.user._id;
    newListing.image = {url, filename};

    newListing.geometry = respose.body.features[0].geometry;

    await newListing.save();
    req.flash("success", "new Roote is Created!");
    return res.redirect("./listings");
};

module.exports.editRouter = async (req, res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id);
    let respose = await geocodingClient.forwardGeocode({
        query: listing.location,
        limit: 1,
    })
      .send();

    listing.geometry = respose.body.features[0].geometry;
    await listing.save();


    console.log( listing.location);
    if(!listing){
        req.flash("error", "Listing you requested doesn't exist!");
        return res.redirect("/listings");
    }
    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload","/upload/h_300,w_250");
    const categories = Listing.schema.path("category").enumValues;

    // let saveGeometry = await newListing.save();

    res.render("./listings/edit.ejs", {listing, originalImageUrl, categories});
};

module.exports.updateRouter = async (req, res) => {
    console.log(req.params);
    let {id} = req.params;
    let listing = await Listing.findById(id);
    // console.log(listing.catergory)
    // console.log(res.locals.currUser);
    if(!listing.owner.equals(res.locals.currUser._id)){
        req.flash("error","you don't have access");
        return res.redirect(`/listings/${id}`);
    }
    listing = await Listing.findByIdAndUpdate(id, {...req.body.listing});
    if(typeof req.file !== "undefined"){
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = {url, filename};
        await listing.save();
    }
    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`);
};

module.exports.deleteRouter = async (req, res) => {
    let {id} = req.params;
    let deleteListing = await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing Deleted!");
    res.redirect("/listings");
};