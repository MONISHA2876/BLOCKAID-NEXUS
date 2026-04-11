const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ message: "ReliefProof API running" });
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/donor", require("./routes/donorRoutes"));
app.use("/api/beneficiary", require("./routes/beneficiaryRoutes"));
app.use("/api/shop", require("./routes/shopRoutes"));
app.use("/api/shared", require("./routes/sharedRoutes"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
