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
Object.defineProperty(exports, "__esModule", { value: true });
const express = __importStar(require("express"));
const path = require('path');
const signin_1 = require("../controller/signin");
require('dotenv').config();
const loginRouter = express.Router();
loginRouter.use(express.json());
loginRouter.use(express.urlencoded({ extended: true }));
loginRouter.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend', 'logInPage.html'));
});
loginRouter.get('/:userName', (req, res) => {
    //console.log("req.params")
});
loginRouter.post('/', async (req, res) => {
    const new_username = req.body.username;
    const new_password = req.body.password;
    const userName = await signin_1.userModel.findOne({ username: new_username });
    //console.log(userName)
    if (!userName) {
        res.json({ message: "User Name deesn't exists\nSign In first" });
    }
    else {
        const password = userName.password;
        if (password === new_password) {
            req.session.user = userName.username;
            // console.log("req.session.user",req.session.user)
            res.redirect(`http://${process.env.IP_ADDRESS}:${process.env.PORT}/user/${userName.username}`);
            // console.log("password found",password)
        }
        else {
            res.json({ message: "Wrong Password" });
            //  console.log("password not found")
        }
    }
});
exports.default = loginRouter;
