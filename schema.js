const Joi = require("joi");
const review = require("./models/review");

module.exports.listingSchema = Joi.object({
    listing: Joi.object({
        title: Joi.string().required(),
        description: Joi.string().required(),
        country: Joi.string().required(),
        location: Joi.string().required(),
        price: Joi.number().required().min(0),
        // image: Joi.string().allow("", null).uri(),
        image: Joi.object({
    filename: Joi.string().allow("", null),
    url: Joi.string().allow("", null).uri(),
}),
    category: Joi.string().trim().valid(
    "Trending",
    "Rooms",
    "Iconic Cities",
    "Amazing Pool",
    "Mountains",
    "Farm",
    "Camping",
    "Castles"
).required(),
    }).required(),
});

module.exports.reviewSchema = Joi.object({
    review: Joi.object({
        rating: Joi.number().required().min(0).max(5),
        comment: Joi.string().required(),
    }).required(),
});