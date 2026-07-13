import { readCookie } from "../lib/session-cookie.js";
import * as authService from "../services/auth-service.js";
import { serverT } from "../lib/i18n.js";

export async function requireAuth(request, response, next) {
  try {
    const session = await authService.getSession(readCookie(request));

    if (!session.authenticated) {
      response.status(401).json({
        error: serverT(request.locale, "errors.authenticationRequired"),
      });
      return;
    }

    request.user = session.user;
    next();
  } catch (error) {
    next(error);
  }
}
