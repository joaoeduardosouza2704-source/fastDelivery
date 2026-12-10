import { Router } from "express";
import * as entregadorController from "./entregador.controller.js";

export const entregadorRoutes = Router();

entregadorRoutes.get("/entregadores/:id", entregadorController.getbyID);