//==============Start Mentors Controller===============

import { Op } from 'sequelize';
import { Mentor, MentorSkill, SubSkill } from '../../models/index.js';
import { ok, fail } from '../../utils/mentor_system/api-response.js';
import { parseUserID, assertOwner } from '../../utils/mentor_system/assert-owner.js';

// start build list and search query from query string
function buildListQuery(request) {
  // const page = Math.max(1, parseInt(request.query.page, 10)  || 1);
  // const limit = Math.max(1, parseInt(request.query.limit, 10)  || 10);
  // const offset = (page - 1) * limit;
  // const searchText = (request.query.q || '').trim();
  // const minExperience = parseInt(request.query.minExperience,10);
  // const skillId = parseInt(request.query.skillId,10);
  // const subSkillId = parseInt(request.query.subSkillId,10);

  const page = Math.max(1, parseInt(request.query.page, 10) || 1);
  const limit = Math.min(
    50,
    Math.max(1, parseInt(request.query.limit, 10) || 10),
  );
  const offset = (page - 1) * limit;
  const searchText = (request.query.q || "").trim();
  const skillId =
    request.query.skillId !== undefined
      ? parseInt(request.query.skillId, 10)
      : null;
  const subSkillId =
    request.query.subSkillId !== undefined
      ? parseInt(request.query.subSkillId, 10)
      : null;
  const minExperience =
    request.query.minExperience !== undefined
      ? parseInt(request.query.minExperience, 10)
      : null;

  const where = {};
  if (searchText) {
    where[Op.or] = [
      { firstname: { [Op.iLike]: `%${searchText}%` } },
      { lastname: { [Op.iLike]: `%${searchText}%` } },
      { description: { [Op.iLike]: `%${searchText}%` } },
    ];
  }
  if (minExperience !== null && !Number.isNaN(minExperience)) {
    where.experience_years = { [Op.gte]: minExperience };
  }

  const include = [];
  if (skillId !== null && !Number.isNaN(skillId)) {
    include.push({
      model: MentorSkill,
      required: true,
      attributes: [],
      include: [
        {
          model: SubSkill,
          where: { skill_id: skillId },
          required: true,
          attributes: [],
        },
      ],
    });
  } else if (subSkillId !== null && !Number.isNaN(subSkillId)) {
    include.push({
      model: MentorSkill,
      required: true,
      attributes: [],
      include: [
        {
          model: SubSkill,
          where: { sub_skill_id: subSkillId },
          required: true,
          attributes: [],
        },
      ],
    });
  }

  const order = [["user_id", "ASC"]];
  return { page, limit, offset, where, include, order };
}
// start build list and search query from query string
//....................................................

// start GET /mentors - paginated list
const listMentors = async (request, response) => {
  try {
    const { page, limit, offset, where, include, order } =
      buildListQuery(request);
    const { rows, count } = await Mentor.findAndCountAll({
      where,
      include,
      distinct: true,
      subQuery: false,
      limit,
      offset,
      order,
    });
    return ok(response, { item: rows, total: count, page, limit });
  } catch (error) {
    return fail(response, error.message, 500);
  }
};
// end GET /mentors - paginated list
//....................................................

// start GET /mentors/search -same filters list use export from listMentors

const searchMentors = async (request, response) => {
  return listMentors(request, response);
};

// end GET /mentors/search -same filters list
//............................................

// start GET /mentors/useId for one profile

const getMentorById = async (request, response) => {
  try {
    const userId = parseUserID(request.params.userId);
    if (userId === null) {
      return fail(response, "Invalid user id", 400);
    }
    const mentor = await Mentor.findByPk(userId);
    if (!mentor) {
      return fail(response, "Mentor not found", 400);
    }
    return ok(response, mentor);
  } catch (error) {
    return fail(response, error.message, 500);
  }
};

//.........................................
// end GET /mentors/useId for one profile

// start GET /mentors/me - logged-in mentor row

const getMyMentor = async (request, response) => {
  try {
    const mentor = await Mentor.findByPk(request.user.userId);
    if (!mentor) {
      return fail(response, "Mentor profile not found", 400);
    }
    return ok(response, mentor);
  } catch (error) {
    return fail(response, error.message, 500);
  }
};

// end GET /mentors/me - logged-in mentor row
//............................................

// start POST /mentors - CREATE profile mentor for JWT user

const createMentor = async (request, response) => {
  try {
    const userID = request(request.user.userID);
    const exists = await Mentor.findByPk(userID);
    if (exists) {
      return fail(response, "Mentor profile already exists", 400);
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
  } catch (error) {
    return fail(response, error.message, 500);
  }
};

// end POST /mentors - create profile mentor for JWT user
//.......................................................

// start PUT /mentors/userId owner only UPDATE

const updateMentor = async (request, response) => {
  try {
    if (!assertOwner(request, response, request.params.userID)) return;
    const userId = parseInt(request.params.userID);
    const mentor = await Mentor.findByPk(userId);
    if (!mentor) {
      return fail(response, "Mentor not found", 400);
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
    allowedFields.forEach((key) => {
      if (request.body[key] !== undefined) {
        updates[key] = request.body[key];
      }
    });
    updates.update_date = new Data();

    await mentor.update(updates);
    return ok(response, mentor);
  } catch (error) {
    return fail(response, error.message, 500);
  }
};

// start PUT /mentors/userId owner only
//.......................................................

// start DELETE /mentors/userId owner only

const deleteMentor = async (request, response) => {
  try {
    if (!assertOwner(request, response, request.params.userID)) {
      return;
    }

    const userId = parseInt(request.params.userID);
    const Mentor = await Mentor.findByPk(userId);
    if (!Mentor) {
      return fail(response, "Mentor not found", 404);
    }
    await mentor.destroy();
    return ok(response, { delete: true });
  } catch (error) {
    return fail(response, error.message, 500);
  }
};

// end DELETE /mentors/userId owner only
//........................................
//==============End Mentors Controller===============

export {
  listMentors,
  searchMentors,
  getMentorById,
  getMyMentor,
  createMentor,
  updateMentor,
  deleteMentor,
};
