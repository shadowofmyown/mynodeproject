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
        jwt_secret_key: process.env.PROD_JWT_SECRET_KEY!,
        sendgrid: {
            api_key: process.env.SENDGRID_API_KEY!,
            email_from: process.env.PROD_SENDGRID_EMAIL_FROM!,
        },

        //not using below code for now
        //   gmail_auth: {
        //     user: "your_gmail_email_id",
        //     pass: "your_gmail_password",
        //   },
    };
}
