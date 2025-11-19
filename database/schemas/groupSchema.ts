 import mongoose from "../userdata";

const group_schema=new mongoose.Schema({

    groupName:{
        type:String,
        required:true
    }
})

export default group_schema;