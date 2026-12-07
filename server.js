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

app.get("/teachers", function(request, response) {
    db.collection("teacher").find({}).toArray()
        .then(function(teachers) {
            response.json(teachers);
        })
        .catch(function(error) {
            response.status(500).send("Error retrieving teachers");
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

app.get("/enrolment/:lessonid", function(request, response) {
    var lessonId = Number(request.params.lessonid);

    db.collection("order").find({}).toArray()
        .then(function(orders) {
            var total = 0;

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

client.connect().then(function() {
    console.log("Connected to MongoDB");

    var port = process.env.PORT || 3000;

    app.listen(port, function() {
        console.log("App started on port " + port);
    });
}).catch(function(error) {
    console.log("MongoDB connection failed:", error.message);
});