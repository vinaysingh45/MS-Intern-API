import "dotenv/config";
import cors from "cors";
import express, { Express } from "express";
import mongoose from "mongoose";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import routes from "./routes/index";

const app: Express = express();

const PORT: string | number = process.env.PORT || 4000;

app.use(
	cors({
		origin: [process.env.MS_APP_URL as string, process.env.MS_INTERN_URL as string],
		credentials: true
	})
);
app.use(morgan("dev"));
app.use(express.json({ limit: "50mb" }));
app.use(
	express.urlencoded({ extended: true, limit: "50mb", parameterLimit: 1000000 })
);
app.use(cookieParser());
app.use(
	express.raw({
		type: ["image/png", "image/jpg", "image/jpeg"],
		limit: "50mb",
	})
);
mongoose
	.connect(process.env.MONGO_URI as string)
	.then(() => {
		app.listen(PORT, () => {
			console.log(`Server is running on Port ${PORT}`);
		});
	})
	.catch((error) => {
		throw error;
	});
routes(app);
