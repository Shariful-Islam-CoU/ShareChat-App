import   express from 'express'
import * as http from 'http'
const path = require('path')
import mongoose  from 'mongoose'
import { Server } from 'socket.io'
import { env } from 'node:process';
import {signinRouter,userModel} from './controller/signin'
import loginRouter from './controller/login'
import userHomeRouter from './controller/userHome'
import {chattingRouter,chatSocket} from './controller/chatting'
import session from 'express-session'
require('dotenv').config();

const app= express()
const port = process.env.PORT 
const myIPaddress = process.env.IP_ADDRESS
// const myIPaddress = '127.0.0.1'
// const myIPaddress = '0.0.0.0'


app.use(express.urlencoded({extended:true}))
app.use(session({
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

app.use("/sounds", express.static(path.join(__dirname, "sounds")));




app.get('/', async(req,res)=>{
    res.sendFile(path.join(__dirname,'/frontend','homePage.html'))
})

app.get('/getIP',async(req,res)=>{
    res.json({ip:myIPaddress,port:port})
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


app.use('/signin',signinRouter)
app.use('/login',loginRouter)
app.use('/user/:userName',userHomeRouter)
app.use('/user/:userName/:chatType/:chatUser',chattingRouter)

const server=http.createServer(app)

const io= new Server(server)

chatSocket(io)


server.listen(port,'0.0.0.0',()=>{
    console.log(`Everything is okey in :${port} at ${myIPaddress}`);
})





