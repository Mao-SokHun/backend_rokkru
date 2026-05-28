function ok(response, data, status = 200) {
  return response.status(status).json({ success: true, data });
}

function fail(response, message, status = 400) {
  return response.status(status).json({ success: false, error: message });
}

module.exports = { ok, fail };