"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Room = void 0;
class Room {
    constructor(roomName) {
        this.roomName = roomName;
        this.users = new Map;
    }
}
exports.Room = Room;
