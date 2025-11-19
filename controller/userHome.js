"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express = __importStar(require("express"));
const path = require('path');
const userdata_1 = __importDefault(require("../database/userdata"));
const signin_1 = require("../controller/signin");
const groupSchema_1 = __importDefault(require("../database/schemas/groupSchema"));
require('dotenv').config();
const userHomeRouter = express.Router({ mergeParams: true });
userHomeRouter.use(express.json());
const port = process.env.PORT;
const myIPaddress = process.env.IP_ADDRESS;
const groupModel = userdata_1.default.model('group', groupSchema_1.default);
var userName;
userHomeRouter.get('/', (req, res) => {
    userName = (req.params.userName);
    // console.log(userName,req.session?.user)
    if (req.session?.user !== userName) {
        return res.redirect(`http://${myIPaddress}:${port}`);
    }
    console.log("User Name =", userName, req.session?.user);
    res.sendFile(path.join(__dirname, '../frontend', 'userHomePage.html'));
});
userHomeRouter.get('/getIP', async (req, res) => {
    res.json({ ip: myIPaddress, port: port });
});
userHomeRouter.get('/getUserList', async (req, res) => {
    const allNames = await signin_1.userModel.findOne({ username: userName }).select({ _id: 0, password: 0, __v: 0 });
    res.send(allNames);
    // console.log(allNames)
});
userHomeRouter.post('/', async (req, res) => {
    const new_groupName = req.body.groupName;
    const is_exists = await groupModel.findOne({ groupName: new_groupName });
    // console.log(is_exists,new_groupName)
    if (is_exists) {
        res.json({ message: "Group Name already exists" });
    }
    else {
        const group = new groupModel({
            groupName: new_groupName
        });
        const groups = await group.save();
        res.json({ message: "go" });
    }
});
userHomeRouter.get('/getGroupList', async (req, res) => {
    const allGroupNames = await groupModel.find({}).select({ _id: 0, __v: 0 });
    res.send(allGroupNames);
    // console.log(allGroupNames)
});
exports.default = userHomeRouter;
