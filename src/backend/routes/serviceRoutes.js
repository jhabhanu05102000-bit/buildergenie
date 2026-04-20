import express from "express";
import * as serviceController from "../controllers/serviceController.js";

const router = express.Router();

// Get all services
router.get("/", serviceController.getAllServices);

// Get service by ID
router.get("/:id", serviceController.getServiceById);

// Create new service
router.post("/", serviceController.createService);

// Update service
router.put("/:id", serviceController.updateService);

// Delete service
router.delete("/:id", serviceController.deleteService);

export default router;
