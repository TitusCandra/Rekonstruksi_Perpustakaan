require("dotenv").config();
const express = require("express");
const cors = require("cors");
const proxy = require("express-http-proxy");

const app = express();
app.use(cors());
app.use(express.json());

const resolvePath = (servicePrefix) => (req) => {
  return `${servicePrefix}${req.url}`;
};

app.use(
  "/api/users",
  proxy(process.env.USER_SERVICE_URL, {
    proxyReqPathResolver: resolvePath("/users"),
  })
);
app.use(
  "/api/books",
  proxy(process.env.CATALOG_SERVICE_URL, {
    proxyReqPathResolver: resolvePath("/books"),
  })
);
app.use(
  "/api/transactions",
  proxy(process.env.TRANSACTION_SERVICE_URL, {
    proxyReqPathResolver: resolvePath("/transactions"),
  })
);

app.get("/", (req, res) => res.status(200).send("API Gateway is running..."));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => 
  console.log(`API Gateway listening on port ${PORT}`)
);
