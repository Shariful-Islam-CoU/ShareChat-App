import * as express from 'express'
import * as http from 'http'
const path = require('path')
import { Socket } from 'socket.io'
import { env } from 'node:process';
import session from 'express-session'
import {signinRouter,userModel} from '../controller/signin'
require('dotenv').config();

const loginRouter=express.Router()
loginRouter.use(express.json()); 
loginRouter.use(express.urlencoded({extended:true}))


loginRouter.get('/', (req,res)=>{
   res.sendFile(path.join(__dirname,'../frontend','logInPage.html'))
})

loginRouter.get('/:userName',(req,res)=>{
  //console.log("req.params")
})


loginRouter.post('/', async(req,res)=>{
  const new_username= req.body.username;
  const new_password=req.body.password;


   const userName= await userModel.findOne({username:new_username})

  //console.log(userName)

  if(!userName){
    res.json({ message: "User Name deesn't exists\nSign In first" });
  }
  else{
    
    const password= userName.password;

    if(password===new_password){
      req.session.user=userName.username;
     // console.log("req.session.user",req.session.user)
    res.redirect(`http://${process.env.IP_ADDRESS}:${process.env.PORT}/user/${userName.username}`)
      // console.log("password found",password)
    }
    else{
        res.json({ message: "Wrong Password" });
      //  console.log("password not found")
    }
  }


})

export default loginRouter;
