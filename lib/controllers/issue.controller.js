"use strict";

const { Op } = require("sequelize");
const Issue = require("../models/issue.js");
const IssueRevision = require("../models/issue_revision.js");
const _ = require("lodash");

// Task 1
// creating a new issue
module.exports.create = async (ctx) => {
  const { title, description } = ctx.request.body;
  const createdBy = ctx.headers["x-user-email"] || "unknown";

  try {
    const newIssue = await Issue.create({
      title,
      description,
      created_by: createdBy,
      updated_by: createdBy,
    });

    // Save revision
    await IssueRevision.create({
      issue_id: newIssue.id,
      issue_data: {
        title: newIssue.title,
        description: newIssue.description,
      },
      changes: {
        title,
        description,
      },
      updated_by: createdBy,
    });

    ctx.status = 201;
    ctx.body = { message: "Issue created successfully", issue: newIssue };
  } catch (error) {
    console.error("Error creating issue:", error);
    ctx.status = 500;
    ctx.body = { error: "Internal server error" };
  }
};

// Task 2
// List of All issue
module.exports.list = async (ctx) => {
  try {
    const issues = await Issue.findAll({
      order: [["created_at", "DESC"]],
    });

    ctx.status = 200;
    ctx.body = issues;
  } catch (error) {
    console.error("Error listing issues:", error);
    ctx.status = 500;
    ctx.body = { error: "Internal server error" };
  }
};

// Task 3
// Modify an Issue

module.exports.update = async (ctx) => {
  const id = ctx.params.id;
  const { title, description } = ctx.request.body;
  const updatedBy = ctx.headers["x-user-email"] || "unknown";

  try {
    const issue = await Issue.findByPk(id);

    if (!issue) {
      ctx.status = 404;
      ctx.body = { message: "Issue not found" };
      return;
    }

    const oldData = issue.toJSON();

    issue.title = title ?? issue.title;
    issue.description = description ?? issue.description;
    issue.updated_by = updatedBy;

    await issue.save();

    const newData = issue.toJSON();
    const changedFields = {};
    if (title !== undefined && title !== oldData.title)
      changedFields.title = title;
    if (description !== undefined && description !== oldData.description)
      changedFields.description = description;

    await IssueRevision.create({
      issue_id: issue.id,
      issue_data: {
        title: issue.title,
        description: issue.description,
      },
      changes: changedFields,
      updated_by: updatedBy,
    });

    ctx.status = 200;
    ctx.body = {
      message: "Issue updated and revision saved",
      issue,
    };
  } catch (error) {
    console.error("Error updating issue:", error);
    ctx.status = 500;
    ctx.body = { error: "Internal server error" };
  }
};

// Task 4
// Issue Revision
module.exports.getRevisions = async (ctx) => {
  const issueId = ctx.params.id;

  try {
    const revisions = await IssueRevision.findAll({
      where: { issue_id: issueId },
      order: [["created_at", "ASC"]],
    });

    ctx.status = 200;
    ctx.body = {
      issue_id: issueId,
      revisions,
    };
  } catch (error) {
    console.error("Error fetching revisions:", error);
    ctx.status = 500;
    ctx.body = { error: "Internal server error" };
  }
};

//{ Task5
// JWT authenticatio is implemented as a middleware}

// Task 6
// Comparison of Issues

module.exports = async (ctx) => {
  const { issueId, revisionAId, revisionBId } = ctx.request.body;

  if (!issueId || !revisionAId || !revisionBId) {
    ctx.status = 400;
    ctx.body = { error: "issueId, revisionAId, and revisionBId are required." };
    return;
  }

  try {
    const revisionA = await IssueRevision.findOne({
      where: { issueId, id: revisionAId },
    });

    const revisionB = await IssueRevision.findOne({
      where: { issueId, id: revisionBId },
    });

    if (!revisionA || !revisionB) {
      ctx.status = 404;
      ctx.body = { error: "One or both revisions not found." };
      return;
    }

    const changes = compareRevisions(revisionA, revisionB);

    ctx.body = {
      before: revisionA,
      after: revisionB,
      changes,
      revisions: await getRevisionsBetween(issueId, revisionAId, revisionBId),
    };
  } catch (err) {
    ctx.status = 500;
    ctx.body = { error: "Failed to compare revisions", details: err.message };
  }
};

function compareRevisions(revisionA, revisionB) {
  const changes = {};
  for (const [key, value] of Object.entries(revisionA.dataValues)) {
    if (revisionB[key] !== value) {
      changes[key] = {
        before: value,
        after: revisionB[key],
      };
    }
  }
  return changes;
}

async function getRevisionsBetween(issueId, revisionAId, revisionBId) {
  return await Revision.findAll({
    where: {
      issueId,
      id: { [Op.between]: [revisionAId, revisionBId] },
    },
    order: [["id", "ASC"]],
  });
}
