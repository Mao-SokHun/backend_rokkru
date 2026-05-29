//==============Start Mentors Skill Controller===============

import { MentorSkill, Skill, SubSkill } from '../../models/index.js';
import { ok, fail } from '../../utils/mentor_system/api-response.js';
import { parseUserID as parseUserId, assertOwner } from '../../utils/mentor_system/assert-owner.js';

// start include skill and subskill name in response
const skillInclude = [
    {
      model: SubSkill,
      attributes: ['sub_skill_id', 'skill_id', 'skill_name'],
      include: [
        {
          model: Skill,
          attributes: ['skill_id', 'skill_name'],
        },
      ],
    },
  ];
// end include skill and subskill name in response
//................................................

// start GET /mentors/skill/listAllSkill
const listSkill = async(request, response) =>{
    try{
        const skill = await Skill.findAll({
            include: [{model: SubSkill}],
            order: [['skill_name','ASC']],
        });
        return ok(response, skill);

    }catch(error){
        return fail(response, error.message, 500);
    }
}
// start GET /mentors/skill/listAllSkill
//......................................

// start GET /mentors/skill/listbyMentor

const listMentorSkills = async (request, response) => {
  try {
    const userId = parseUserId(request.params.userId);
    if (userId === null) {
        return fail(response, 'Invalid user id', 400);
    }
    const items = await MentorSkill.findAll({
      where: { user_id: userId },
      include: skillInclude,
      order: [['ms_id', 'ASC']],
    });

    return ok(response, items);
  } catch (error) {
    return fail(response, error.message, 500);
  }
};

// end GET /mentors/skill/listbyMentor
//....................................

// start​ POST /mentors/skill/addskill

const addMentorSkill = async (request, response) => {
  try {
    if (!assertOwner(request, response, request.params.userId)) return;

    const userId = parseUserId(request.params.userId);
    const subSkillId = parseInt(request.body.sub_skill_id, 10);
    if (Number.isNaN(subSkillId)) {
        return fail(response, 'sub_skill_id is required', 400);
    }

    const subSkill = await SubSkill.findByPk(subSkillId);
    if (!subSkill) {
        return fail(response, 'Sub-skill not found', 404);
    }

    const item = await MentorSkill.create({ user_id: userId, sub_skill_id: subSkillId });
    const withNames = await MentorSkill.findByPk(item.ms_id, { include: skillInclude });

    return ok(response, withNames, 201);
  } catch (error) {
    return fail(response, error.message, 500);
  }
};

// end POST /mentors/skill/addskill
//..................................

// start DELETE /mentors/skill/deleteskill

const deleteMentorSkill = async (request, response) => {
    try {
      if (!assertOwner(request, response, request.params.userId)) return;
  
      const userId = parseUserId(request.params.userId);
      const subSkillId = parseInt(request.params.subSkillId, 10);
  
      const deleted = await MentorSkill.destroy({
        where: { user_id: userId, sub_skill_id: subSkillId },
      });
      if (!deleted) {
        return fail(response, 'Skill not found', 404);
      }
      return ok(response, { deleted: true });
    } catch (error) {
      return fail(response, error.message, 500);
    }
  };

// end DELETE /mentors/skill/deleteskill
//..................................
//==============End Mentors Skill Controller===============

export { listSkill, listMentorSkills, addMentorSkill, deleteMentorSkill };