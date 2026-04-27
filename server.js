const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());

const PORT = 3000;

app.get("/users", (req, res) => {
  res.json([
    { name: "Anna" },
    { name: "Max" },
    { name: "Kate" }
  ]);
});

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});