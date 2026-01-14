"use strict";

const Router = require("koa-router");
const router = new Router();

router.get("/", require("./api/discovery"));
router.get("/health", require("./api/health"));
router.get("/issues/:id", require("./api/issues").get);
router.get("/issues", require("./api/issues").list);
router.post("/issues", require("./api/issues").create);
router.put("/issues/:id", require("./api/issues").update);
router.get("/issues/:id/revisions", require("./api/issues").getRevisions);
router.post("/issues/compare", require("./api/issues").compare);

module.exports = router;
