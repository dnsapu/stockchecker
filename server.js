"use strict";
require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const helmet = require("helmet");
const mongoose = require("mongoose");
const apiRoutes = require("./routes/api.js");
const fccTestingRoutes = require("./routes/fcctesting.js");
const runner = require("./test-runner");
const app = express();

// Para capturar correctamente las IPs detrás de proxies
app.set("trust proxy", true);

// Seguridad con Helmet
app.use(
  helmet.contentSecurityPolicy({
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'"],
    },
  }),
);
app.use(helmet.noSniff());
app.use(helmet.xssFilter());

app.use("/public", express.static(process.cwd() + "/public"));
app.use(cors({ origin: "*" }));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Conectar a MongoDB Atlas
const dbURI = process.env.MONGO_URI;
if (!dbURI) {
  console.error("❌ Error: MONGO_URI no definida en .env");
  process.exit(1);
}

// Configurar Mongoose para evitar warnings de deprecación
mongoose.set("strictQuery", false);

// Conectar a MongoDB con opciones actualizadas (sin useFindAndModify)
mongoose.connect(dbURI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const db = mongoose.connection;
db.on("error", console.error.bind(console, "MongoDB connection error:"));
db.once("open", () => {
  console.log("✅ Conectado a MongoDB Atlas");
});

// Index page
app.route("/").get(function (req, res) {
  res.sendFile(process.cwd() + "/views/index.html");
});

// For FCC testing
fccTestingRoutes(app);

// API routes
apiRoutes(app);

// 404 Not Found
app.use(function (req, res, next) {
  res.status(404).type("text").send("Not Found");
});

// Start server
const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, function () {
  console.log("Listening on port " + PORT);
  if (process.env.NODE_ENV === "test") {
    console.log("Running Tests...");
    setTimeout(function () {
      try {
        runner.run();
      } catch (e) {
        console.log("Tests are not valid:");
        console.error(e);
      }
    }, 3500);
  }
});

module.exports = app;
