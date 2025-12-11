require("dotenv").config();
const express = require("express");
const cors = require("cors");
const transactionRoutes = require("./routes/transaction.routes");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) =>
  res.status(200).send("Transaction Service is running...")
);
app.use("/transactions", transactionRoutes);

const PORT = process.env.PORT || 3003;
app.listen(PORT, () =>
  console.log(`Transaction Service listening on port ${PORT}`)
);
