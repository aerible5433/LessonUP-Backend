var express = require("express");
var cors = require("cors");
var path = require("path");
var MongoClient = require("mongodb").MongoClient;

require("dotenv").config();

var app = express();
var client = new MongoClient(process.env.MONGODB_URI);
var db = client.db("lessonup");

app.use(function(request, response, next) {
    console.log("In comes a request to: " + request.url);
    next();
});

app.use(cors());
app.use(express.json());

app.use("/images", express.static(path.join(__dirname, "images")));

app.use("/images", function(request, response) {
    response.status(404).send("Image not found");
});

app.get("/", function(request, response) {
    response.send("LessonUP server is running");
});

app.get("/lessons", function(request, response) {
    db.collection("lesson").find({}).toArray()
        .then(function(lessons) {
            response.json(lessons);
        })
        .catch(function(error) {
            response.status(500).send("Error retrieving lessons");
        });
});

app.post("/orders", function(request, response) {
    var order = request.body;

    db.collection("order").insertOne(order)
        .then(function(result) {
            response.status(201).json({
                message: "Order saved successfully",
                orderId: result.insertedId
            });
        })
        .catch(function(error) {
            response.status(500).send("Error saving order");
        });
});

client.connect().then(function() {
    console.log("Connected to MongoDB");

    app.listen(3000, function() {
        console.log("App started on port 3000");
    });
}).catch(function(error) {
    console.log("MongoDB connection failed:", error.message);
});