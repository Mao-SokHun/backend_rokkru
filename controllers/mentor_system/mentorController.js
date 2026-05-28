//==============Start Mentors Controller===============

const {op} = require('sequelize');
const {Mentor, MentorSkill, SubSkill, Mentor} = require('../../models')
const {ok, fial, fail } =require('../../utils/mentor_system/api-response')
const {parseUserID, assertOwner} = require('../../utils/mentor_system/assert-owner');
const { request, response } = require('express');
const { body } = require('express-validator');
const e = require('cors');

// start build list and search query from query string
function buildListQuery(request){
    const page = Math.max(1, parseInt(request.query.page, 10)  || 1);
    const limit = Math.max(1, parseInt(request.query.page, 10)  || 1);
    const offset = (page - 1) * limit;
    const searchText = (request.query.q || '').trim();
    const minExperience = parseInt(request.query.minExperience,10);
    const skillId = parseInt(request.query.skillId,10);
    const subSkillId = parseInt(request.query.SubSkillID,10);

    const where = {};
    if (searchText){
        where[op.or] = [
            {firstname: {[op.iLike]: `%${searchText}`}},
            {lastname: {[op.iLike]: `%${searchText}`}},
            {description: {[op.iLike]: `%${searchText}`}},
        ];
    }
    if (!Number.isNaN(minExperience)){
        where.experience_years = { [op.gte]: minExperience};
    }

    const include = [];
    if(!Number.isNaN(SkillId)){
        include.push({
            model: MentorSkill,
            where: { skill_id: SkillId},
            required: true,
            attributes: [],
        });

    }else if (!Number.isNaN(SubSkillID)){
        include.push({
            modul: MentorSkill,
            require: true,
            attributes: [],
            include: [{
                model:SubSkill,
                where: {sub_skill_id: sub_skillId},
                required: true,
                attributes: [],
            }],
        });
    }
    
}
// start build list and search query from query string
//....................................................


// start GET /mentors - paginated list
exports.listMentors = async (request, response) => {
    try{
        const {page, limit, offset, where, include, order} = buildListQuery(request);
        const {rows, count} = await Mentor.findAndCountAll({
            where,
            include,
            distinct: true,
            limit,
            offset,
            order,
        });
        return ok(response, {item: rows, total:count, page, limit});
    }catch(error){
        return fail(response, error.message, 500);
    };
    
};
// end GET /mentors - paginated list
//....................................................


// start GET /mentors/search -same filters list use export from listMentors

exports.searchMentors = async (request,response) =>{
    return exports.listMentors(request,response);
}

// end GET /mentors/search -same filters list
//............................................

// start GET /mentors/useId for one profile

exports.getMentorById = async (request, response) =>{
    try{
        const userId = parseUserID(request.params.userId);
        if(userId === null){
            return fail(response, 'Invalid user id', 400);
        }
        const mentor = await Mentor.findByPk(userId);
        if(!mentor){
            return fail(response, 'Mentor not found', 400);
        }
        return ok(response, mentor);

    }catch(error){
        return fail(response, error.message, 500);

    };
}

//.........................................
// end GET /mentors/useId for one profile

// start GET /mentors/me - logged-in mentor row

exports.getMyMentor = async (request, response) =>{
    try{
        const mentor = await Mentor.findByPk(request.user.userId);
        if(!mentor){
            return fail(response, 'Mentor profile not found', 400);
        }
        return ok(response, mentor);
    }catch(error){
        return fail (response, error.message, 500);
    };
    
};

// end GET /mentors/me - logged-in mentor row
//............................................


// start POST /mentors - CREATE profile mentor for JWT user

exports.createMentor = async(request, response)=>{
    try{
        const userID = request(request.user.userID);
        const exists =  await Mentor.findByPk(userID);
        if(exists){
            return fail(response, 'Mentor profile already exists', 400);
        }
        const {
            firstname,
            lastname,
            gender,
            phone_number,
            address,
            experience_years,
            description,
            profile_picture,
        } = request.body;
    }catch(error){
        return fail(response, error.message, 500)
    }
};

// end POST /mentors - create profile mentor for JWT user
//.......................................................


// start PUT /mentors/userId owner only UPDATE

exports.updateMentor = async(request, response) =>{
    try{
        if(!assertOwner(request, response, request.params.userID))  return;
        const userId = parseInt(request.params.userID);
        const mentor = await Mentor.findByPk(userId);
        if(!mentor){
            return fail(response, 'Mentor not found', 400);
        }
        const allowedFields = [
            firstname,
            lastname,
            gender,
            phone_number,
            address,
            experience_years,
            description,
            profile_picture,
        ];
        
        const updates = {};
        allowedFields.forEach((key) =>{
            if(request.body[key] !== undefined){
                updates[key] = request.body[key];
            }
            
        });
        updates.update_date = new Data();

        await mentor.update(updates);
        return ok(response, mentor)

    }catch(error){
        return fail(response, error.message, 500)
    }
}

// start PUT /mentors/userId owner only
//.......................................................


// start DELETE /mentors/userId owner only

exports.deleteMentor = async(request,response) =>{
    try{
        if(!assertOwner(request, response, request.params.userID)){
            return;
        }

        const userId = parseInt(request.params.userID);
        const Mentor = await Mentor.findByPk(userId);
        if(!Mentor){
            return fail (response, 'Mentor not found',404); 
        }
        await mentor.destroy();
        return ok(response, {delete:true});

    }catch(error){
        return fail(response, error.message, 500)
    }
}

// end DELETE /mentors/userId owner only
//........................................
//==============End Mentors Controller===============