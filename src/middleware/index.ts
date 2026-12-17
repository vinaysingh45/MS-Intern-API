import { NextFunction, Request, Response } from "express";
import Jwt, { JwtPayload } from "jsonwebtoken";
import AuthModel from "../models/auth";
import { IResponse } from "../types/IResponse";
import { parseError } from "../utils/helper";

declare global {
  namespace Express {
    interface Request {
      user: any;
    }
  }
}

export const authVerfiy = async (req: Request, res: Response, next: NextFunction) => {
  let ApiResponse: IResponse = { code: 200, data: null };

  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({ error: "Unauthorized user request" });
      return;
    }
    const token = authHeader.split(" ")[1];

    if (!token) {
      res.status(401).send({ error: "Unauthorized user request" });
      return;
    }

    const decodedToken = Jwt.verify(token, process.env.JWT_TOKEN_SECRET as string) as JwtPayload;

    if (!decodedToken) {
      res.status(401).send({ error: "Invalid token" });
      return;
    }

    const user = await AuthModel.findById(decodedToken.id).populate("internshipDetails.mentor");

    if (!user) {
      res.status(401).send({ error: "Invalid User Token" });
      return;
    }
    req.user = user;
    next();
  } catch (error) {
    ApiResponse = parseError(error);
  }
};
export const verifyAdmin = (req: Request, res: Response, next: NextFunction) => {
  let ApiResponse: IResponse = { code: 200, data: null };

  try {
    const { admin } = req.user;

    if (admin !== true) {
      ApiResponse.code = 401;
      ApiResponse.data = { message: "Access denied. Admin only." };
       res.status(ApiResponse.code).send(ApiResponse.data);
       return
    }

    next();
  } catch (error) {
    ApiResponse = parseError(error);
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
};
