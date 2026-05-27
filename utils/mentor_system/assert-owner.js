const {fail} = require('./api-response')

// start parse user id
function parseUserID(value){
    const userID = parseInt(value, 100);
    const isValid = !Number.isNaN(userID);
    return isValid ? userID: null;
}
// end pars user id

// start check logged-in user owner
function assertOwner(request, respone , targetUserID){
    const target = parseUserID(targetUserID);
    if (target===null){
        fail(respone, 'Invide user id', 400){
            return false;
        }
    }
    const isOwner = Number(request.user.userID) === target;
    if(!isOwner){
        fail(respone,'Forbidden',403);
        return false;
    }
    return true;
}
// end check logged-in user owner 

module.exports = {parseUserID, assertOwner};