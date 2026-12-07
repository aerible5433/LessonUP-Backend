// Import the packages needed for the backend
var express = require("express");
var cors = require("cors");
var path = require("path");
var MongoClient = require("mongodb").MongoClient;

require("dotenv").config();

// Set up Express and the MongoDB database
var app = express();
var client = new MongoClient(process.env.MONGODB_URI);
var db = client.db("lessonup");

// Logs incoming requests to the server
app.use(function(request, response, next) {
    console.log("In comes a request to: " + request.url);
    next();
});

// Allows frontend requests and reads JSON data
app.use(cors());
app.use(express.json());

// Serves lesson images from the images folder
app.use("/images", express.static(path.join(__dirname, "images")));

// Returns an error if an image cannot be found
app.use("/images", function(request, response) {
    response.status(404).send("Image not found");
});

// Checks if the server is running
app.get("/", function(request, response) {
    response.send("LessonUP server is running");
});

// Gets all lessons from MongoDB
app.get("/lessons", function(request, response) {
    db.collection("lesson").find({}).toArray()
        .then(function(lessons) {
            response.json(lessons);
        })
        .catch(function(error) {
            response.status(500).send("Error retrieving lessons");
        });
});

// Searches lessons by subject, location, price or spaces
app.get("/search", function(request, response) {
    var search = String(request.query.q || "").toLowerCase();

    db.collection("lesson").find({}).toArray()
        .then(function(lessons) {
            var results = lessons.filter(function(lesson) {
                return lesson.topic.toLowerCase().includes(search)
                    || lesson.location.toLowerCase().includes(search)
                    || String(lesson.price).includes(search)
                    || String(lesson.space).includes(search);
            });

            response.json(results);
        })
        .catch(function(error) {
            response.status(500).send("Error searching lessons");
        });
});

// Gets all teachers from the database
app.get("/teachers", function(request, response) {
    db.collection("teacher").find({}).toArray()
        .then(function(teachers) {
            response.json(teachers);
        })
        .catch(function(error) {
            response.status(500).send("Error retrieving teachers");
        });
});

// Saves a new order in MongoDB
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

// Updates a lesson using its ID
app.put("/lessons/:id", function(request, response) {
    var id = Number(request.params.id);

    db.collection("lesson").updateOne(
        {id: id},
        {$set: request.body}
    ).then(function(result) {
        if (result.matchedCount === 0) {
            response.status(404).send("Lesson not found");
        } else {
            response.json({message: "Lesson updated successfully"});
        }
    }).catch(function(error) {
        response.status(500).send("Error updating lesson");
    });
});

// Calculates how many spaces have been booked for a lesson
app.get("/enrolment/:lessonid", function(request, response) {
    var lessonId = Number(request.params.lessonid);

    db.collection("order").find({}).toArray()
        .then(function(orders) {
            var total = 0;

            // Goes through each order and adds the booked spaces
            orders.forEach(function(order) {
                order.lessons.forEach(function(lesson) {
                    if (lesson.lessonId === lessonId) {
                        total += lesson.space;
                    }
                });
            });

            response.json({
                lessonId: lessonId,
                enrolment: total
            });
        })
        .catch(function(error) {
            response.status(500).send("Error retrieving enrolment");
        });
});

// Connects to MongoDB before starting the server
client.connect().then(function() {
    console.log("Connected to MongoDB");

    // Uses the Render port or 3000 when running locally
    var port = process.env.PORT || 3000;

    app.listen(port, function() {
        console.log("App started on port " + port);
    });
}).catch(function(error) {
    console.log("MongoDB connection failed:", error.message);
});