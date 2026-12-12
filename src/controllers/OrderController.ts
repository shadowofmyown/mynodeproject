import Order from "../models/Order";

export class OrderController {

    static async placeOrder(req, res, next) {
        const data = req.body;
        const user_id = req.user.aud;
        const restaurant = req.restaurant;
        try {
            let orderData: any = {
                user_id,
                restaurant_id: data.restaurant_id,
                order: data.order,
                address: data.address,
                status: data.status,
                payment_status: data.payment_status,
                payment_mode: data.payment_mode,
                total: data.total,
                grandTotal: data.grandTotal,
                deliveryCharge: data.deliveryCharge
            };
            if (data.instruction) orderData = { ...orderData, instruction: data.instruction };
            const order = await new Order(orderData).save();
            // delete order.user_id;
            // delete order.__v;
            const response_order = {
                restaurant_id: restaurant,
                address: order.address,
                order: JSON.parse(order.order),
                instruction: order.instruction || null,
                grandTotal: order.grandTotal,
                total: order.total,
                deliveryCharge: order.deliveryCharge,
                status: order.status,
                payment_status: order.payment_status,
                payment_mode: order.payment_mode,
                created_at: order.created_at,
                updated_at: order.updated_at
            };
            res.send(response_order);
        } catch (e) {
            next(e);
        }
    }

    static async getUserOrders(req, res, next) {
        console.log('Inside getUserOrders', req.query.limit);
        const user_id = req.user.aud;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        try {
            const totalOrders = await Order.countDocuments({ user_id });
            const orders = await Order.find({ user_id }, { user_id: 0, __v: 0 }).skip(skip).limit(limit)
                .sort({ 'created_at': -1 })
                .populate('restaurant_id')
                .exec();
            res.send({ orders: orders, page, limit, totalOrders });
        } catch (e) {
            next(e);
        }
    }

}