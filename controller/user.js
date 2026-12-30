const User = require("../models/user");

module.exports.renderSignUp =  (req, res) => {
    res.render("user/signup");
};

module.exports.signUp =  async (req, res) => {
    try{let {username, email, password} = req.body;
    let newUser = new User({username, email});
    const registeredUser = await User.register(newUser, password);
    console.log(registeredUser);
    req.login(registeredUser, (err) => {
        if(err) {
            return next(err);
        }
        req.flash("success", "welcome to WnaderLust");
        res.redirect("/listings");
    });
  } catch (e) {
    req.flash("error", e.message);
    res.redirect("/signup");
  }
};

module.exports.renderLogin = (req, res) => {
    res.render("user/login.ejs");
};

module.exports.login =  async (req, res) => {
        req.flash("success", "Welcome back to WanderLust");
        let redirectUrl = res.locals.redirectUrl || "/listings";
        res.redirect(redirectUrl);
};

module.exports.logOut =  (req, res, next) => {
    req.logout((err) => {
        if(err){
            return next(err);
        }
        req.flash("success", "successfully logout");
        res.redirect("/listings");
    });
};