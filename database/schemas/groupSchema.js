"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const userdata_1 = __importDefault(require("../userdata"));
const group_schema = new userdata_1.default.Schema({
    groupName: {
        type: String,
        required: true
    }
});
exports.default = group_schema;
