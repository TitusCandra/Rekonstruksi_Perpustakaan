require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bookRoutes = require("./routes/book.routes");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) =>
  res.status(200).send("Catalog Service is running...")
);
app.use("/books", bookRoutes);

const PORT = process.env.PORT || 3002;
app.listen(PORT, () =>
  console.log(`Catalog Service listening on port ${PORT}`)
);
