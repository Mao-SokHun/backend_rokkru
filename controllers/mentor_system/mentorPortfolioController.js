//==============Start Mentors Portfolio Controller===============

import MentorPortfolio from '../../models/mentorPortfolioModel.js';
import { ok, fail } from '../../utils/mentor_system/api-response.js';
import { parseUserID as parseUserId, assertOwner } from '../../utils/mentor_system/assert-owner.js';

// start GET /motors/userId/portfolio

const listPortfolio = async (request,response)=>{
    try{
        const mentorId = parseUserId(request.params.userId);
        if(mentorId === null){
            return fail(response, 'Invalid user id', 400);
        }
        const items = await MentorPortfolio.findAll({
            where: {mentor_id: mentorId},
            order: [['link', 'ASC']],
        });
        return ok(response, items, 200);

    }catch(error){
        return fail (response, error.message, 500);
    }
};

// end GET /motors/userId/portfolio 
//..................................

// start POST /motors/userId/portfolio - JSON body

const creatPortfolio = async (request, response)=>{
    try{
        if(!assertOwner(request, response, request.params.userId)){
            return;
        }
        const item = await MentorPortfolio.create({
            mentor_id: mentorId,
            link,
            link_tag: link_tag || null,

        });
        return ok(response, item , 201)

    }catch(error){
        return fail(response, error.message, 500);
    }

}

// end GET /motors/userId/portfolio
//..................................

// start PATCH /mentors/:userId/portfolio/:link
const updatePortfolio = async (request, response) => {
  try {
    if (!assertOwner(request, response, request.params.userId)) {
      return;
    }
    const mentorId = parseUserId(request.params.userId);
    if (mentorId === null) {
      return fail(response, 'Invalid user id', 400);
    }

    const link = decodeURIComponent(request.params.link);
    const item = await MentorPortfolio.findOne({
      where: { mentor_id: mentorId, link },
    });
    if (!item) {
      return fail(response, 'Portfolio item not found', 404);
    }

    if (request.body.link !== undefined && request.body.link !== link) {
      return fail(
        response,
        'To change the URL, delete this item and create a new one',
        400
      );
    }

    if (request.body.link_tag === undefined) {
      return fail(response, 'No fields to update', 400);
    }

    await item.update({ link_tag: request.body.link_tag });
    return ok(response, item);
  } catch (error) {
    return fail(response, error.message, 500);
  }
};

// end GET /motors/userId/portfolio
//..................................

// start DELETE /motors/userId/portfolio/link

const deletePortfolio = async(request, response)=>{
    try{
        if(!assertOwner(request,response,request.params.userId)){
            return;
        }
        const mentorId = parseUserId(request.params.userId);
        const link = decodeURIComponent(request.params.link);
        const deleted = await MentorPortfolio.destroy({
            where: {
                mentor_id: mentorId, link
            },
        });
        if(!deleted){
            return fail(response, 'Portfolio item not found', 404);
        }
        return ok(response, {deleted: true});
        
    }catch(error){
        return fail (response, error.message, 500);
    }
}

// end DELETE /motors/userId/portfolio/link
//.........................................
//==============End Mentors Portfolio Controller===============

export { listPortfolio, creatPortfolio, updatePortfolio, deletePortfolio };