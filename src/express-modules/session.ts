import { Request, Response, NextFunction } from "express";
import session  from "express-session";
import { appConfig } from "../config/app.config";


export const authSession = session( {
    secret: process.env.SESSION_SECRET || 'super-secret-key-change-in-prod',
    resave: false, // Prevents saving session if unmodified
    saveUninitialized: false, // Prevents creating empty sessions for unauthenticated users
    cookie: {
      httpOnly: true, // Mitigates XSS attacks by blocking client-side JS access
      secure: process.env.NODE_ENV === 'production', // Requires HTTPS in production
      sameSite: 'lax', // Protects against CSRF
      maxAge: 1000 * 60 * 60 * 24, // 24 hours
    }
  }
);

export const requireWebAuth = (req: Request, res: Response, next: NextFunction) => {
    if (req.session.userId) {
        next();
        return;
    }
    if (req.method == "GET") {
        req.session.redirectTo = encodeURIComponent(getSafeRedirectPath(req.originalUrl));
        
        console.log("REDIRECT: ", req.session.redirectTo);
        req.session.save((saveErr) => {  
            if (saveErr) {
                console.log("Error Saving Redirect");
            } else {
                console.log("Success Saving Redirect");
            }
            res.redirect(appConfig.webLoginUrl);
        });
        return;
    }
    res.redirect(appConfig.webLoginUrl);
    return;
};

export const getSafeRedirectPath = (target?:string, fallback=appConfig.webLoginUrl) : string => {
    if (!target) return fallback;
    if (target.startsWith("//")) return fallback;
    if (target.startsWith("https://")) return fallback;
    if (target.startsWith("http://")) return fallback;
    return target;
}