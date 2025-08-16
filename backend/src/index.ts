import express from "express";
import cors from "cors";
import surveyRoutes from "./routes/survey";

const app = express();
app.use(cors());
app.use(express.json()); // <-- required

app.use("/api/survey", surveyRoutes);

app.listen(4000, () => console.log("Backend running on http://localhost:4000"));
