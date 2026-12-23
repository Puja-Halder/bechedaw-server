import { Request, Response, NextFunction } from "express";
import {
  createOrder as createOrderService,
  getBuyerOrders,
  getBuyerOrderById,
} from "../services/order.service.js";

const createOrder = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const buyer = res.locals.user;

    const orders = await createOrderService(req.body, buyer.id);

    const orderIds = (orders as any[]).map((order) =>
      order._id.toString()
    );

    res.status(201).json({
      success: true,
      message:
        "Your orders have been created successfully. Proceed to payment.",
      data: {
        orders,
        orderIds,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getMyOrders = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const buyer = res.locals.user;

    const orders = await getBuyerOrders(buyer.id);

    res.status(200).json({
      success: true,
      message: "Your orders retrieved successfully.",
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

const getMyOrderById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const buyer = res.locals.user;

    const order = await getBuyerOrderById(
      req.params.orderId as string,
      buyer.id
    );

    res.status(200).json({
      success: true,
      message: "Order retrieved successfully.",
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

export {
  createOrder,
  getMyOrders,
  getMyOrderById,
};