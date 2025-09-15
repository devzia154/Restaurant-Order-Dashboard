import { Router } from "express";
import {
  getOrders, getOrder, postOrder, patchOrderStatus,
  deleteOrder, deleteManyOrders
} from "../controllers/orders.controller.js";

const router = Router();

router.get("/", getOrders);
router.get("/:id", getOrder);
router.post("/", postOrder);
router.patch("/:id", patchOrderStatus);

router.delete("/", deleteManyOrders);
router.delete("/:id", deleteOrder);

export default router;
