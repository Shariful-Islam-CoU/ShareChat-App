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
exports.userModel = exports.signinRouter = void 0;
const express = __importStar(require("express"));
const path = require('path');
const userdata_1 = __importDefault(require("../database/userdata"));
const userSchema_1 = __importDefault(require("../database/schemas/userSchema"));
require('dotenv').config();
const signinRouter = express.Router();
exports.signinRouter = signinRouter;
signinRouter.use(express.json());
const userModel = userdata_1.default.model("user", userSchema_1.default);
exports.userModel = userModel;
signinRouter.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend', 'signInPage.html'));
});
signinRouter.post('/', async (req, res) => {
    const new_username = req.body.username;
    const new_password = req.body.password;
    const is_exists = await userModel.findOne({ username: new_username });
    console.log(is_exists);
    if (is_exists) {
        res.json({ message: "User Name already exists" });
    }
    else {
        const previousUser = await userModel.find({}).select({ _id: 0, password: 0, __v: 0, newMessageNumber: 0 });
        for (let user in previousUser) {
            const users = await userModel.findOne({ username: previousUser[user].username });
            const newDATA = { friendName: new_username, newMessageCount: 0 };
            users?.newMessageNumber.push(newDATA);
            await users?.save();
            // console.log("Previous user ",users)
        }
        const user = new userModel({
            username: new_username,
            password: new_password
        });
        const users = await user.save();
        const Newusers = await userModel.findOne({ username: new_username });
        for (let user in previousUser) {
            Newusers?.newMessageNumber.push({ friendName: previousUser[user].username, newMessageCount: 0 });
        }
        Newusers?.save();
        req.session.user = new_username;
        // console.log("Name",await userModel.find({}))
        res.json({ message: "go" });
    }
});
