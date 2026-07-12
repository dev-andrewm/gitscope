import { readCookie } from "../lib/session-cookie.js";
import * as authService from "../services/auth-service.js";

export async function requireAuth(request, response, next) {
  try {
    const session = await authService.getSession(readCookie(request));

    if (!session.authenticated) {
      response.status(401).json({
        error: "Authentication required",
      });
      return;
    }

    request.user = session.user;
    next();
  } catch (error) {
    next(error);
  }
}
