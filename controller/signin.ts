import * as express from 'express'
import * as http from 'http'
const path = require('path')
import mongoose  from '../database/userdata'
import { Socket } from 'socket.io'
import { env } from 'node:process';
import session from 'express-session'
import user_schema from '../database/schemas/userSchema'
import { utimes } from 'node:fs'
require('dotenv').config();

const signinRouter=express.Router()
signinRouter.use(express.json()); 

const userModel= mongoose.model("user",user_schema)



signinRouter.get('/', (req,res)=>{
   res.sendFile(path.join(__dirname,'../frontend','signInPage.html'))
})

signinRouter.post('/',async(req,res)=>{
  const new_username= req.body.username;
  const new_password=req.body.password;

  const is_exists= await userModel.findOne({username:new_username})

  console.log(is_exists)

  if(is_exists){
    res.json({ message: "User Name already exists" });
  }
  else{
    const previousUser= await userModel.find({}).select({_id:0,password:0,__v:0,newMessageNumber:0});

    for( let user in previousUser){
      const users= await userModel.findOne({username:previousUser[user].username});
      const newDATA={friendName:new_username,newMessageCount:0}
      users?.newMessageNumber.push(newDATA)
      await users?.save()
     // console.log("Previous user ",users)
    }
    
    const user=new userModel({
        username:new_username,
        password:new_password
    });
    const users= await user.save();

    const Newusers= await userModel.findOne({username:new_username});

    for(let user in previousUser){
      Newusers?.newMessageNumber.push({friendName:previousUser[user].username,newMessageCount:0})
      
    }
    Newusers?.save()


    

    req.session.user=new_username
   // console.log("Name",await userModel.find({}))
    res.json({ message: "go" });
  }


})

export  {signinRouter,userModel};



