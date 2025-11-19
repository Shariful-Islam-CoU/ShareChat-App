"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const userdata_1 = __importDefault(require("../userdata"));
const user_schema = new userdata_1.default.Schema({
    username: {
        type: String,
        required: true
    },
    password: {
        type: String,
        required: true
    },
    newMessageNumber: [
        {
            friendName: {
                type: String,
            },
            newMessageCount: {
                type: Number,
                default: 0
            }
        }
    ]
});
exports.default = user_schema;
