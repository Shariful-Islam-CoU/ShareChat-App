"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const userdata_1 = __importDefault(require("../userdata"));
const chatSchema = new userdata_1.default.Schema({
    groupname: {
        type: String,
    },
    messages: [
        {
            sender: {
                type: String,
                required: true
            },
            message: {
                type: String,
                required: true
            },
            time: {
                type: Date,
                default: Date.now(),
                required: true
            }
        }
    ]
});
exports.default = chatSchema;
