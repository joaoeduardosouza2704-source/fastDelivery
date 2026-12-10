import { Router } from "express";
import * as restaurantesController from "./restaurantes.controller.js";

const router = Router();

router.get("/restaurantes", restaurantesController.listarTodos);

export const restaurantesRoutes = router;