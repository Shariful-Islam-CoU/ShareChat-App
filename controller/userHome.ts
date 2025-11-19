import * as  express from 'express'
import * as http from 'http'
const path = require('path')
import mongoose  from "../database/userdata";
import { Socket } from 'socket.io'
import { env } from 'node:process';
import {signinRouter,userModel} from '../controller/signin'
import group_schema from '../database/schemas/groupSchema'
import { utimes } from 'node:fs'
import session from 'express-session'
require('dotenv').config();

const userHomeRouter=express.Router({ mergeParams: true })
userHomeRouter.use(express.json()); 


const port = process.env.PORT 
const myIPaddress = process.env.IP_ADDRESS
const groupModel= mongoose.model('group',group_schema)

var userName;


userHomeRouter.get('/', (req,res)=>{

   userName=(req.params.userName);
  // console.log(userName,req.session?.user)
   if(req.session?.user!==userName){
      return res.redirect(`http://${myIPaddress}:${port}`)
   }
   console.log("User Name =",userName,req.session?.user)
   res.sendFile(path.join(__dirname,'../frontend','userHomePage.html'))
})

userHomeRouter.get('/getIP',async(req,res)=>{
    res.json({ip:myIPaddress,port:port})
});

userHomeRouter.get('/getUserList',async(req,res)=>{
   const allNames=await userModel.findOne({username:userName}).select({_id:0,password:0,__v:0});
   res.send(allNames)
  // console.log(allNames)
})


userHomeRouter.post('/', async(req,res)=>{
   const new_groupName=req.body.groupName;


   const is_exists= await groupModel.findOne({groupName:new_groupName})
  // console.log(is_exists,new_groupName)

  if(is_exists){
    res.json({ message: "Group Name already exists" });
  }
  else{
    const group=new groupModel({
        groupName:new_groupName
    });
    const groups= await group.save();
    res.json({ message: "go" });
  }
})


userHomeRouter.get('/getGroupList',async(req,res)=>{
   const allGroupNames=await groupModel.find({}).select({_id:0,__v:0});
   res.send(allGroupNames)
 // console.log(allGroupNames)
})

export default userHomeRouter;