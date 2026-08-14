const express = require('express')
const { getNavItems, createNavItem, updateNavItem, deleteNavItem } = require('../controller/navbar.controller')
const { updateNavItemRules, createNavItemRules, mongoIdParamRules } = require('../validations/navbar.validation')
const navbarRoutes = express.Router()

navbarRoutes.get("/", getNavItems)
navbarRoutes.post("/add-navbar", createNavItemRules, createNavItem)
navbarRoutes.put("/:id", updateNavItemRules, updateNavItem)
navbarRoutes.delete("/:id", mongoIdParamRules, deleteNavItem)

module.exports = navbarRoutes