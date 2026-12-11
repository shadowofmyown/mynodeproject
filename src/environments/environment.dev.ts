import { Environment } from "./environment";
import * as dotenv from "dotenv";
dotenv.config();
export const DevEnvironment: Environment = {
    db_uri: process.env.DEV_DB_URI!,
    jwt_secret_key: process.env.DEV_JWT_SECRET_KEY!,
    sendgrid: {
        api_key: process.env.SENDGRID_API_KEY!,
        email_from: process.env.DEV_SENDGRID_EMAIL_FROM!,
    },
    //not using below code for now
    // gmail_auth: {
    //     user: process.env.DEV_GMAIL_USER!,
    //     pass: process.env.DEV_GMAIL_PASSWORD!,
    // },
};
