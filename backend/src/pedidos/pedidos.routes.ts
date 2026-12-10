import { Router } from "express";
import * as pedidosController from "./pedidos.controller.js";

export const pedidosRoutes = Router();

pedidosRoutes.post("/pedidos", pedidosController.create);
pedidosRoutes.get("/pedidos/:id", pedidosController.get);
pedidosRoutes.patch("/pedidos/:id/status", pedidosController.atualizarStatus);
pedidosRoutes.patch("/pedidos/:id/entregador", pedidosController.atribuirEntregador);