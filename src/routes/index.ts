import { Application, Request, Response, Router } from "express";
import mongoose from "mongoose";
import auth from "./auth";
import telgramRoutes from "./telgramRoutes";
import timelogRoutes from "./timelogRoutes";
import todo from "./todo";
import google from "./googleRoutes";
import leave from "./leave";
import  summary  from "./monthlySummary";
import policy from "./hrPolicies"
import progressReport from "./progressReport";
import admin from "./admin";
const registerRoutes = (app: Application) => {
  const router: Router = Router();
  router.use(auth);
  router.use(todo);
  router.use(telgramRoutes);
  router.use(timelogRoutes);
  router.use(google);
  router.use(leave);
  router.use(policy);
  router.use(summary);
  router.use(progressReport);
  router.use(admin);
  router.get("/health", (req: Request, res: Response) => {
    res.status(200).json({
      status: "ok",
      db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
      timestamp: new Date().toISOString(),
    });
  });
  router.use("/*", (req: Request, res: Response) => {
    res.status(404).send("Not found");
  });
  app.use("/api", router);
};

export default registerRoutes;
