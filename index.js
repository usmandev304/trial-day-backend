"use strict";

const Koa = require("koa");
const bodyParser = require("koa-bodyparser");
require("dotenv").config();

const config = require("./config");
const router = require("./lib/routes");
const authMiddleware = require("./lib/middlewares/auth.middleware.js");

const app = new Koa();
app.use(authMiddleware());

app.use(bodyParser());
app.use(router.routes());
app.use(router.allowedMethods());

const port = process.env.NODE_LOCAL_PORT || 3000;

app.listen(port);
console.log("Listening on http://localhost:%s/", port);
