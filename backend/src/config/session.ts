import session from "express-session";
import dotenv from "dotenv";

dotenv.config();

const {
    SESSION_SECRET,
    NODE_ENV
} = process.env;

const isProd = NODE_ENV === "production";

const sessionConfig = session({
    secret: SESSION_SECRET!,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: isProd ? "none" : "lax",
        secure: isProd,
        maxAge: 1000 * 60 * 60 * 24
    }
});

export default sessionConfig;
