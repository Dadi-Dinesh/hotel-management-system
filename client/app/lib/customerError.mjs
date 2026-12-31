export function customerError(error, fallback) {
  switch (error?.response?.status) {
    case 401:
      return "Your session has expired. Please scan the table QR code again.";
    case 403:
      return "This table or session is unavailable. Scan the QR code again or ask staff for help.";
    case 404:
      return "Please check your table number and try again.";
    case 429:
      return "Too many requests. Please wait a moment before trying again.";
    default:
      if (error?.response?.status >= 500) {
        return "Service is temporarily unavailable. Please try again shortly or ask staff for help.";
      }
      if (error?.code === "ECONNABORTED" || error?.code === "ERR_NETWORK") {
        return "We couldn’t connect right now. Please check your connection and try again.";
      }
      return fallback;
  }
}
