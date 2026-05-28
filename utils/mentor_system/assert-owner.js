const { fail } = require('./api-response');

function parseUserID(value) {
  const userID = parseInt(value, 10);
  const isValid = !Number.isNaN(userID);
  return isValid ? userID : null;
}

function assertOwner(request, response, targetUserID) {
  const target = parseUserID(targetUserID);
  if (target === null) {
    fail(response, 'Invalid user id', 400);
    return false;
  }
  const isOwner = Number(request.user.userID) === target;
  if (!isOwner) {
    fail(response, 'Forbidden', 403);
    return false;
  }
  return true;
}

module.exports = { parseUserID, assertOwner };