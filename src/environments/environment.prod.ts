import { Environment } from "./environment";
import * as dotenv from "dotenv";
dotenv.config();

export function getProdEnvironment(): Environment {
    const dbUri = process.env.MONGODB_URI;
    if (!dbUri) {
        throw new Error("MONGODB_URI must be set in production");
    }

    return {
        db_uri: dbUri,
        jwt_secret_key: "secreat_Key_1234",
        sendgrid: {
            api_key: process.env.SENDGRID_API_KEY,
            email_from: "nishanto1993@gmail.com",
        },

        //not using below code for now
        //   gmail_auth: {
        //     user: "your_gmail_email_id",
        //     pass: "your_gmail_password",
        //   },
    };
}
