/**
 * Sends a standardized JSON success response.
 */
export const sendResponse = (res, { statusCode = 200, data = null, message = 'OK', meta = undefined }) => {
  const payload = {
    success: true,
    message,
    data,
  };

  if (meta !== undefined) {
    payload.meta = meta;
  }

  return res.status(statusCode).json(payload);
};
