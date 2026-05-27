const {op} = require('sequelize');
const {Mentor, MentorSkill, SubSkill} = require('../../models')
const {ok, fial } =require('../../utils/mentor_system/api-response')
const {parseUserID, assertOwner} = require('../../utils/mentor_system/assert-owner')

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