var express = require("express");
var cors = require("cors");

var app = express();

app.use(cors());

app.get("/", function(request, response) {
    response.send("LessonUP server is running");
});

app.listen(3000, function() {
    console.log("App started on port 3000");
});