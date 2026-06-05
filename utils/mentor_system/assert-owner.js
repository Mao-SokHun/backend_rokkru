import { fail } from './api-response.js';

function parseUserID(value) {
  const userID = parseInt(value, 10);
  const isValid = !Number.isNaN(userID);
  return isValid ? userID : null;
}

// Requires req.user.userID from team auth middleware (not wired yet).
function assertOwner(req, res, targetUserID) {
  const target = parseUserID(targetUserID);
  if (target === null) {
    fail(res, 'Invalid user id', 400);
    return false;
  }
  const isOwner = Number(req.user.userID) === target;
  if (!isOwner) {
    fail(res, 'Forbidden', 403);
    return false;
  }
  return true;
}

export { parseUserID, assertOwner };
