import * as cardapioController from './cardapio.controller';
import {Router} from "express";

const router = Router();

router.get('/restaurantes/:id/cardapio', cardapioController.getCardapio);

export const cardapioRoutes = router;