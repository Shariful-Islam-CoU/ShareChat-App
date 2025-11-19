import   express from "express"
import mongoose from "mongoose";
const app=express()


app.use(express.json())
app.use(express.urlencoded({extended:true}))


main().catch(err => console.log(err));

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/sharechat').then(()=>console.log("db is connected"));

}

export default  mongoose;

