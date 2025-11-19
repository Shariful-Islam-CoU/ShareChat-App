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
const express_1 = __importDefault(require("express"));
const http = __importStar(require("http"));
const path = require('path');
const socket_io_1 = require("socket.io");
const signin_1 = require("./controller/signin");
const login_1 = __importDefault(require("./controller/login"));
const userHome_1 = __importDefault(require("./controller/userHome"));
const chatting_1 = require("./controller/chatting");
const express_session_1 = __importDefault(require("express-session"));
require('dotenv').config();
const app = (0, express_1.default)();
const port = process.env.PORT;
const myIPaddress = process.env.IP_ADDRESS;
// const myIPaddress = '127.0.0.1'
// const myIPaddress = '0.0.0.0'
app.use(express_1.default.urlencoded({ extended: true }));
app.use((0, express_session_1.default)({
    secret: 'mySecretKey',
    resave: false,
    saveUninitialized: false
}));
app.use((req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    next();
});
app.use("/sounds", express_1.default.static(path.join(__dirname, "sounds")));
app.get('/', async (req, res) => {
    res.sendFile(path.join(__dirname, '/frontend', 'homePage.html'));
});
app.get('/getIP', async (req, res) => {
    res.json({ ip: myIPaddress, port: port });
});
app.get('/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) {
            console.error(err);
        }
        // Prevent caching after logout
        res.setHeader('Cache-Control', 'no-store');
        res.redirect('/login');
    });
});
app.use('/signin', signin_1.signinRouter);
app.use('/login', login_1.default);
app.use('/user/:userName', userHome_1.default);
app.use('/user/:userName/:chatType/:chatUser', chatting_1.chattingRouter);
const server = http.createServer(app);
const io = new socket_io_1.Server(server);
(0, chatting_1.chatSocket)(io);
server.listen(port, '0.0.0.0', () => {
    console.log(`Everything is okey in :${port} at ${myIPaddress}`);
});
