import Category from "../models/Category";
import Restaurant from "../models/Restaurant";
import User from "../models/User";
import { getPagination } from "../utils/pagination";
import { Utils } from "../utils/Utils";

export class RestaurantController {

    static async addRestaurant(req, res, next) {
        const restaurant = req.body;
        console.log('restaurant', restaurant)
        const path = req.file.path;
        const verification_token = Utils.generateVerificationToken();
        try {
            // create restaurant user
            const hash = await Utils.encryptPassword(restaurant.password);
            const data = {
                email: restaurant.email,
                verification_token,
                verification_token_time: Date.now() + new Utils().MAX_TOKEN_TIME,
                phone: restaurant.phone,
                password: hash,
                name: restaurant.name,
                type: 'restaurant',
                status: 'active'
            };
            const user = await new User(data).save();
            // create restaurant
            let restaurant_data: any = {
                email: restaurant.email,
                name: restaurant.res_name,
                // short_name: restaurant.short_name,
                location: JSON.parse(restaurant.location),
                address: restaurant.address,
                openTime: restaurant.openTime,
                closeTime: restaurant.closeTime,
                status: restaurant.status,
                cuisines: JSON.parse(restaurant.cuisines),
                price: parseInt(restaurant.price),
                delivery_time: parseInt(restaurant.delivery_time),
                city_id: restaurant.city_id,
                user_id: user._id,
                cover: path
            };
            if (restaurant.description) restaurant_data = { ...restaurant_data, description: restaurant.description };
            const restaurantDoc = await new Restaurant(restaurant_data).save();

            // create categories
            const categoriesData = JSON.parse(restaurant.categories).map(x => {
                return { name: x, restaurant_id: restaurantDoc._id };
            });
            const categories = Category.insertMany(categoriesData);

            res.send(restaurantDoc);

            // send mail to restaurant user for verification
            // await NodeMailer.sendMail({
            //     to: [user.email],
            //     subject: 'Email Verification',
            //     html: `<h1>Your Otp is ${verification_token}</h1>`
            // });
        } catch (e) {
            next(e);
        }
    }

    static async getNearbyRestaurants(req, res, next) {
        // const METERS_PER_MILE = 1609.34;
        // const METERS_PER_KM = 1000;
        // const EARTH_RADIUS_IN_MILE = 3963.2;
        const EARTH_RADIUS_IN_KM = 6378.1;
        const data = req.query;
        try {
            console.log("1. Before query");

            const restaurants = await Restaurant.find({
                status: 'active',
                location: {
                    $geoWithin: {
                        $centerSphere: [
                            [
                                parseFloat(data.lng),
                                parseFloat(data.lat)
                            ],
                            parseFloat(data.radius) / EARTH_RADIUS_IN_KM
                        ]
                    }
                }
            });

            console.log("2. Query successful");
            // console.log("restaurants:", restaurants);

            res.send(restaurants);

            console.log("3. Response sent");

        } catch (e) {
            console.log("4. CATCH");
            console.log("ERROR:", e);
            // console.log("MESSAGE:", e.message);
        }
    }

    static async searchNearbyRestaurants(req, res, next) {
        // const METERS_PER_MILE = 1609.34;
        // const METERS_PER_KM = 1000;
        // const EARTH_RADIUS_IN_MILE = 3963.2;
        const EARTH_RADIUS_IN_KM = 6378.1;
        const data = req.query;
        try {
            const restaurants = await Restaurant.find(
                {
                    status: 'active',
                    name: { $regex: data.name, $options: 'i' },
                    location: {
                        // $nearSphere: { 
                        //     $geometry: 
                        //     { 
                        //         type: "Point", 
                        //         coordinates: [ parseFloat(data.lng), parseFloat(data.lat) ]
                        //     }, 
                        //     $maxDistance: parseFloat(data.radius) * METERS_PER_KM 
                        // }
                        $geoWithin: {
                            $centerSphere: [
                                [parseFloat(data.lng), parseFloat(data.lat)],
                                parseFloat(data.radius) / EARTH_RADIUS_IN_KM
                            ]
                        }
                    }
                }
            );
            res.send(restaurants);
        } catch (e) {
            next(e);
        }
    }

    static async getRestaurants(req, res, next) {
        const user_id = req.user.aud;
        console.log('user_id', user_id);
        try {
            const { page, limit, skip } = getPagination(req.query);
            const totalRestaurants = await Restaurant.countDocuments({ user_id });
            console.log('totalRestaurants', totalRestaurants);
            const totalPages = Math.ceil(totalRestaurants / limit);
            const hasNextPage = page < totalPages;
            const hasPreviousPage = page > 1;
            const restaurants = await Restaurant.find(
                {
                    status: 'active'
                }
            ).skip(skip).limit(limit);
            res.send({ restaurants: restaurants, page, limit, totalPages, hasNextPage, hasPreviousPage });
        } catch (e) {
            next(e);
        }
    }

}