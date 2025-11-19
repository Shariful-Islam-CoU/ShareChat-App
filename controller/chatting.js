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
exports.chattingRouter = void 0;
exports.chatSocket = chatSocket;
const express = __importStar(require("express"));
const path = require('path');
const signin_1 = require("../controller/signin");
const userdata_1 = __importDefault(require("../database/userdata"));
const chatSchema_1 = __importDefault(require("../database/schemas/chatSchema"));
require('dotenv').config();
const rooms = new Map();
const userChatMap = new Map();
const chattingRouter = express.Router();
exports.chattingRouter = chattingRouter;
chattingRouter.use(express.json());
chattingRouter.use(express.urlencoded({ extended: true }));
const chatModel = userdata_1.default.model('message', chatSchema_1.default);
const port = process.env.PORT;
const myIPaddress = process.env.IP_ADDRESS;
chattingRouter.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend', 'chattingPage.html'));
});
chattingRouter.get('/getIP', async (req, res) => {
    res.json({ ip: myIPaddress, port: port });
});
function chatSocket(io) {
    io.on('connection', (socket) => {
        console.log("Socket connected: ", socket.id);
        var currentUserINserver;
        socket.on('joinRoom', (currentUser) => {
            socket.join(currentUser);
            currentUserINserver = currentUser;
            console.log(`User ${socket.id} joined room: ${currentUser}`);
        });
        socket.on('openChat', (data) => {
            const { currentUser, friendName } = data;
            if (friendName) {
                userChatMap[currentUser] = friendName;
                if (userChatMap[friendName]) {
                    console.log(`${friendName} is already chatting with ${userChatMap[friendName]}`);
                }
            }
        });
        var groupNAME;
        socket.on('toCreateGroup', async (data) => {
            const groupName1 = data.groupName1;
            const groupName2 = data.groupName2;
            console.log(groupName1, groupName2);
            const groupNameDB1 = await chatModel.findOne({ groupname: groupName1 });
            const groupNameDB2 = await chatModel.findOne({ groupname: groupName2 });
            if (groupNameDB1 || groupNameDB2) {
                console.log("exist");
                if (groupNameDB1) {
                    groupNAME = groupNameDB1?.groupname;
                    // groupNameDB1?.messages.push(newMessage)
                    await groupNameDB1?.save();
                }
                else {
                    groupNAME = groupNameDB2?.groupname;
                    //  groupNameDB2?.messages.push(newMessage)
                    await groupNameDB2?.save();
                }
            }
            else {
                console.log("not exits");
                groupNAME = groupName1;
                const newChat = new chatModel({
                    groupname: groupName1,
                    //  messages:[newMessage]
                });
                await newChat.save();
            }
            //    rooms[groupNAME]=new Room(groupNAME)
            socket.emit("groupCreated", groupNAME);
        });
        socket.on("updateNewMessageNumberToZERO", async (currentUser, friendName) => {
            await signin_1.userModel.updateOne({ username: currentUser, "newMessageNumber.friendName": friendName }, { $set: { "newMessageNumber.$.newMessageCount": 0 } });
        });
        socket.on('chatMessage', async (data, actualGroupName, receiver) => {
            console.log('Received chat message:', data);
            if (receiver && userChatMap[receiver] !== data.sender) {
                //     const user= await userModel.findOne({username:receiver});
                //  //   console.log("user",user?.newMessageNumber)
                //     const newMessageNumber=user?.newMessageNumber.find((friend)=>friend.friendName===data.sender);
                //    console.log("newMessageNumber",newMessageNumber?.newMessageCount)
                const updatedUser = await signin_1.userModel.findOneAndUpdate({ username: receiver, "newMessageNumber.friendName": data.sender }, { $inc: { "newMessageNumber.$.newMessageCount": 1 } }, { new: true });
                const updatedFriend = updatedUser?.newMessageNumber.find(f => f.friendName === data.sender);
                console.log("newValue", updatedFriend?.newMessageCount);
                socket.broadcast.to(receiver).emit('notification', {
                    sender: data.sender,
                    message: data.message,
                    time: data.time,
                    newMessageNumber: updatedFriend?.newMessageCount || 0
                });
                //await userModel.updateOne({username:data.sender},{$set:{newMessageNumber:newMessageNumber.newMessageNumber + 1}});
            }
            const newMessage = {
                sender: data.sender,
                message: data.message,
                time: data.time
            };
            groupNAME = actualGroupName;
            const groupNameDB = await chatModel.findOne({ groupname: groupNAME });
            groupNameDB?.messages.push(newMessage);
            await groupNameDB?.save();
            const allmessages = await chatModel.findOne({ groupname: groupNAME });
            const allmessagesFinal = allmessages?.messages[allmessages.messages.length - 1];
            //    console.log(connectedUsers.get(room_name))
            //   let u=new User()
            //   u.name=data.sender;
            //   rooms[groupNAME].users.set(socket.id,u)
            socket.join(actualGroupName);
            socket.emit('getMessages', allmessagesFinal, groupNAME);
            socket.broadcast.to(actualGroupName).emit('getMessages', allmessagesFinal, groupNAME);
            console.log("Send data", allmessagesFinal, "mainGroupName", groupNAME);
        });
        socket.on('getAllMessage', async (groupNAME1, groupNAME2) => {
            // console.log(groupNAME1,groupNAME2)
            const allmessages1 = await chatModel.find({ groupname: groupNAME1 }).select({ _id: 0, groupname: 0 });
            const allmessages2 = await chatModel.find({ groupname: groupNAME2 }).select({ _id: 0, groupname: 0 });
            //  console.log(allmessages1,allmessages2)
            if (allmessages1.length > 0) {
                socket.emit('getAllMessages', allmessages1);
                //     console.log("allmessages1",allmessages1)
            }
            else if (allmessages2.length > 0) {
                socket.emit('getAllMessages', allmessages2);
                //    console.log("allmessages2",allmessages2)
            }
            else {
                socket.emit('getAllMessages', "empty");
                //    console.log("Empty")
            }
        });
        socket.on("isTypingSend", async (isTyping, actualGroupName) => {
            socket.join(actualGroupName);
            if (isTyping === true) {
                console.log("isTypingSend", isTyping, actualGroupName);
                socket.broadcast.to(actualGroupName).emit("isTypingBack", true, actualGroupName);
            }
            else {
                console.log("isTypingSend", isTyping, actualGroupName);
                socket.broadcast.to(actualGroupName).emit("isTypingBack", false, actualGroupName);
            }
        });
        socket.on("sendFriendList", async (currentUser) => {
            console.log("sendFriendList", currentUser);
            const user = await signin_1.userModel.findOne({ username: currentUser }).select({ newMessageNumber: 1, _id: 0 });
            console.log("user new", user?.newMessageNumber);
            socket.emit("getFriendList", user?.newMessageNumber);
        });
        //    socket.on('disconnect', () => {
        //     // Optional: Clean up userChatMap if needed
        //     for (const user in userChatMap) {
        //       if (userChatMap[user] === socket.userName) {
        //         delete userChatMap[user];
        //       }
        //     }
        //   });
    });
}
