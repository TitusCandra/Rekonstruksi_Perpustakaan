require("dotenv").config();
const express = require("express");
const cors = require("cors");
const userRoutes = require("./routes/user.routes");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => 
  res.status(200).send("User Service is running...")
);
app.use("/users", userRoutes);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => 
  console.log(`User Service listening on port ${PORT}`)
);
