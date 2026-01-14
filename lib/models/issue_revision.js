"use strict";

const Sequelize = require("sequelize");
const sequelize = require("./connection");

module.exports = sequelize.define(
  "issue_revision",
  {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    issue_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
    },
    issue_data: {
      type: Sequelize.JSON,
      allowNull: false,
    },
    changes: {
      type: Sequelize.JSON,
      allowNull: true,
    },
    updated_by: {
      type: Sequelize.STRING,
      defaultValue: "unknown",
    },
  },
  {
    timestamps: true,
    updatedAt: "updated_at",
    createdAt: "created_at",
    tableName: "issue_revisions",
  }
);
