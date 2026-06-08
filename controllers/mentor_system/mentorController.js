// ============= Start mentors controller =============

import path from 'path';
import fs from 'fs/promises';
import { Op } from 'sequelize';
import {
  Mentor,
  MentorSkill,
  MentorPortfolio,
  MentorPost,
  MentorExperience,
  SubSkill,
  Skill,
} from '../../models/index.js';
import { SKILL_ATTRS, SUB_SKILL_ATTRS } from '../../utils/mentor_system/skillDisplayName.js';
import { ok, fail } from '../../utils/mentor_system/apiResponse.js';
import { parseUserID, assertOwner } from '../../utils/mentor_system/assertOwner.js';
import { getAuthUserId } from '../../utils/mentor_system/getAuthUserId.js';
import { profilePictureUploadDir } from '../../middleware/mentor_system/profilePictureUpload.js';
import { portfolioUploadDir } from '../../middleware/mentor_system/portfolioUpload.js';
import {
  getAttachmentsFromItem,
  deletePortfolioFilesForItem,
} from '../../utils/mentor_system/portfolioHelpers.js';

function buildProfilePictureUrl(req, userId, filename) {
  const host = req.get('host') || 'localhost:3000';
  const protocol = req.protocol || 'http';
  const safeName = encodeURIComponent(String(filename ?? ''));
  return `${protocol}://${host}/api/v1/profile-pictures/${userId}/${safeName}`;
}

function filenameFromProfilePictureUrl(stored) {
  const text = String(stored ?? '').trim();
  if (!text) return null;
  const match = text.match(/\/profile-pictures\/\d+\/([^/?#]+)/i);
  if (!match) return null;
  try {
    return path.basename(decodeURIComponent(match[1]));
  } catch {
    return path.basename(match[1]);
  }
}

async function removeStoredProfilePicture(userId, storedUrl) {
  const filename = filenameFromProfilePictureUrl(storedUrl);
  if (!filename || !/^[\w.-]+$/.test(filename)) return;
  const filePath = path.join(profilePictureUploadDir(userId), filename);
  try {
    await fs.unlink(filePath);
  } catch {
    /* ignore missing file */
  }
}

// Start build list and search query
function buildListQuery(req) {

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(
    50,
    Math.max(1, parseInt(req.query.limit, 10) || 10),
  );
  const offset = (page - 1) * limit;
  const searchText = (req.query.q || "").trim();
  const skillId =
    req.query.skillId !== undefined
      ? parseInt(req.query.skillId, 10)
      : null;
  const subSkillId =
    req.query.subSkillId !== undefined
      ? parseInt(req.query.subSkillId, 10)
      : null;
  const minExperience =
    req.query.minExperience !== undefined
      ? parseInt(req.query.minExperience, 10)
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
  const subSkillInclude = {
    model: SubSkill,
    attributes: SUB_SKILL_ATTRS,
    include: [
      {
        model: Skill,
        attributes: SKILL_ATTRS,
      },
    ],
  };

  const mentorSkillWhere = {};
  if (skillId !== null && !Number.isNaN(skillId)) {
    mentorSkillWhere.skill_id = skillId;
  }
  if (subSkillId !== null && !Number.isNaN(subSkillId)) {
    mentorSkillWhere.sub_skill_id = subSkillId;
  }

  include.push({
    model: MentorSkill,
    required: Object.keys(mentorSkillWhere).length > 0,
    where: Object.keys(mentorSkillWhere).length > 0 ? mentorSkillWhere : undefined,
    include: [
      {
        model: Skill,
        attributes: SKILL_ATTRS,
      },
      subSkillInclude,
    ],
  });

  const order = [["user_id", "ASC"]];
  return { page, limit, offset, where, include, order };
}
// End build list and search query

// Start GET /mentors - paginated list
const listMentors = async (req, res) => {
  try {
    const { page, limit, offset, where, include, order } =
      buildListQuery(req);
    const { rows, count } = await Mentor.findAndCountAll({
      where,
      include,
      distinct: true,
      subQuery: false,
      limit,
      offset,
      order,
    });
    return ok(res, { item: rows, total: count, page, limit });
  } catch (error) {
    return fail(res, error.message, 500);
  }
};
// End GET /mentors - paginated list

// Start GET /mentors/search
const searchMentors = async (req, res) => {
  return listMentors(req, res);
};
// End GET /mentors/search

// Start GET /mentors/:userId
const getMentorById = async (req, res) => {
  try {
    const userId = parseUserID(req.params.userId);
    if (userId === null) {
      return fail(res, "Invalid user id", 400);
    }
    const mentor = await Mentor.findByPk(userId);
    if (!mentor) {
      return fail(res, "Mentor not found", 400);
    }
    return ok(res, mentor);
  } catch (error) {
    return fail(res, error.message, 500);
  }
};
// End GET /mentors/:userId

// Start GET /mentors/me
const getMyMentor = async (req, res) => {
  try {
    const userId = getAuthUserId(req);
    if (userId === null) return fail(res, 'Unauthorized', 401);
    const mentor = await Mentor.findByPk(userId);
    if (!mentor) {
      return fail(res, "Mentor profile not found", 400);
    }
    return ok(res, mentor);
  } catch (error) {
    return fail(res, error.message, 500);
  }
};
// End GET /mentors/me

// Start POST /mentors
const createMentor = async (req, res) => {
  try {
    const userID = getAuthUserId(req);
    if (userID === null) return fail(res, 'Unauthorized', 401);
    const exists = await Mentor.findByPk(userID);
    if (exists) {
      return fail(res, "Mentor profile already exists", 400);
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
    } = req.body;

    const mentor = await Mentor.create({
      user_id: userID,
      firstname,
      lastname,
      gender,
      phone_number,
      address,
      experience_years,
      description,
      profile_picture,
      create_date: new Date(),
    });
    return ok(res, mentor, 201);
  } catch (error) {
    return fail(res, error.message, 500);
  }
};
// End POST /mentors

// Start PUT /mentors/:userId
const updateMentor = async (req, res) => {
  try {
    if (!assertOwner(req, res, req.params.userId)) return;
    const userId = parseInt(req.params.userId, 10);
    const mentor = await Mentor.findByPk(userId);
    if (!mentor) {
      return fail(res, "Mentor not found", 400);
    }
    const allowedFields = [
      "firstname",
      "lastname",
      "gender",
      "phone_number",
      "address",
      "experience_years",
      "description",
      "profile_picture",
    ];

    const updates = {};
    allowedFields.forEach((key) => {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    });
    updates.update_date = new Date();

    await mentor.update(updates);
    return ok(res, mentor);
  } catch (error) {
    return fail(res, error.message, 500);
  }
};
// End PUT /mentors/:userId

async function removeUploadDir(dirPath) {
  try {
    await fs.rm(dirPath, { recursive: true, force: true });
  } catch {
    /* ignore missing dir */
  }
}

/** Delete related mentor rows and uploaded files before removing mentor profile. */
async function deleteMentorRelatedData(userId, mentor) {
  const portfolioItems = await MentorPortfolio.findAll({ where: { mentor_id: userId } });
  for (const item of portfolioItems) {
    const files = getAttachmentsFromItem(item);
    await deletePortfolioFilesForItem(userId, item.link, files);
  }
  await MentorPortfolio.destroy({ where: { mentor_id: userId } });
  await removeUploadDir(portfolioUploadDir(userId));

  await MentorSkill.destroy({ where: { user_id: userId } });
  await MentorPost.destroy({ where: { user_id: userId } });
  await MentorExperience.destroy({ where: { mentor_id: userId } });

  if (mentor.profile_picture) {
    await removeStoredProfilePicture(userId, mentor.profile_picture);
  }
  await removeUploadDir(profilePictureUploadDir(userId));
}

// Start DELETE /mentors/:userId
const deleteMentor = async (req, res) => {
  try {
    if (!assertOwner(req, res, req.params.userId)) {
      return;
    }

    const userId = parseInt(req.params.userId, 10);
    const mentor = await Mentor.findByPk(userId);
    if (!mentor) {
      return fail(res, "Mentor not found", 404);
    }
    await deleteMentorRelatedData(userId, mentor);
    await mentor.destroy();
    return ok(res, { delete: true });
  } catch (error) {
    return fail(res, error.message, 500);
  }
};
// End DELETE /mentors/:userId

// ============= Start profile picture =============
const serveProfilePicture = async (req, res) => {
  try {
    const userId = parseUserID(req.params.userId);
    if (userId === null) return fail(res, 'Invalid user id', 400);

    const filename = path.basename(decodeURIComponent(req.params.filename ?? ''));
    if (!filename || !/^[\w.-]+$/.test(filename)) {
      return fail(res, 'Invalid file name', 400);
    }

    const filePath = path.join(profilePictureUploadDir(userId), filename);
    try {
      await fs.access(filePath);
    } catch {
      return fail(res, 'File not found', 404);
    }

    return res.sendFile(path.resolve(filePath));
  } catch (error) {
    return fail(res, error.message, 500);
  }
};

const uploadProfilePicture = async (req, res) => {
  try {
    if (!assertOwner(req, res, req.params.userId)) return;
    const userId = parseInt(req.params.userId, 10);
    if (!req.file?.filename) {
      return fail(res, 'Profile image file is required', 400);
    }

    const mentor = await Mentor.findByPk(userId);
    if (!mentor) return fail(res, 'Mentor not found', 404);

    const previous = mentor.profile_picture;
    const pictureUrl = buildProfilePictureUrl(req, userId, req.file.filename);

    await mentor.update({
      profile_picture: pictureUrl,
      update_date: new Date(),
    });

    if (previous && previous !== pictureUrl) {
      await removeStoredProfilePicture(userId, previous);
    }

    return ok(res, { profile_picture: pictureUrl });
  } catch (error) {
    if (req.file?.filename) {
      const userId = parseInt(req.params.userId, 10);
      if (!Number.isNaN(userId)) {
        await removeStoredProfilePicture(userId, buildProfilePictureUrl(req, userId, req.file.filename));
      }
    }
    return fail(res, error.message, 500);
  }
};
// ============= End profile picture =============

export {
  listMentors,
  searchMentors,
  getMentorById,
  getMyMentor,
  createMentor,
  updateMentor,
  deleteMentor,
  uploadProfilePicture,
  serveProfilePicture,
};
// ============= End mentors controller =============
