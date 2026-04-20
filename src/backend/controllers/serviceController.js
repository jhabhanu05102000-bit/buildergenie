import { NextResponse } from "next/server";
import * as serviceModel from "../models/serviceModel.js";

export async function getServicesHandler(req) {
  try {
    const services = await serviceModel.getAllServices();
    return NextResponse.json({ services });
  } catch (error) {
    console.error("Error in getServicesHandler:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function getServiceByIdHandler(req, { params }) {
  try {
    const { id } = params;
    const service = await serviceModel.getServiceById(id);

    if (!service) {
      return NextResponse.json({ error: "Service not found" }, { status: 404 });
    }

    return NextResponse.json({ service });
  } catch (error) {
    console.error("Error in getServiceByIdHandler:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function createServiceHandler(req) {
  try {
    const { name, description, price, durationMinutes, image } =
      await req.json();

    if (!name || !description || !price || !durationMinutes) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const service = await serviceModel.createService({
      name,
      description,
      price: parseFloat(price),
      durationMinutes: parseInt(durationMinutes),
      image,
    });

    return NextResponse.json({ service }, { status: 201 });
  } catch (error) {
    console.error("Error in createServiceHandler:", error);
    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "A service with this name already exists" },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function updateServiceHandler(req, { params }) {
  try {
    const { id } = params;
    const { name, description, price, durationMinutes, image } =
      await req.json();

    if (!name || !description || !price || !durationMinutes) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const service = await serviceModel.updateService({
      id,
      name,
      description,
      price: parseFloat(price),
      durationMinutes: parseInt(durationMinutes),
      image,
    });

    return NextResponse.json({ service });
  } catch (error) {
    console.error("Error in updateServiceHandler:", error);
    if (error.message === "Service not found") {
      return NextResponse.json({ error: "Service not found" }, { status: 404 });
    }
    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "A service with this name already exists" },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function deleteServiceHandler(req, { params }) {
  try {
    const { id } = params;
    const service = await serviceModel.deleteService(id);
    return NextResponse.json({ service });
  } catch (error) {
    console.error("Error in deleteServiceHandler:", error);
    if (error.message === "Service not found") {
      return NextResponse.json({ error: "Service not found" }, { status: 404 });
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function updateServiceByIdHandler(req, params) {
  return updateServiceHandler(req, { params });
}

export async function deleteServiceByIdHandler(req, params) {
  return deleteServiceHandler(req, { params });
}
