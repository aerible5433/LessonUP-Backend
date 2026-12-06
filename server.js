var express = require("express");
var cors = require("cors");
var path = require("path");

var app = express();

app.use(function(request, response, next) {
    console.log("In comes a request to: " + request.url);
    next();
});

app.use(cors());

app.use("/images", express.static(path.join(__dirname, "images")));

app.use("/images", function(request, response) {
    response.status(404).send("Image not found");
});

app.get("/", function(request, response) {
    response.send("LessonUP server is running");
});

app.listen(3000, function() {
    console.log("App started on port 3000");
});