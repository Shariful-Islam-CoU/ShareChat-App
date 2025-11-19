
import mongoose from "../userdata";

const chatSchema= new mongoose.Schema({
    groupname:{
        type:String,
    },
    messages:
        [
            {
                sender:{
                    type:String,
                    required:true
                },
                message:{
                    type:String,
                    required:true
                },
                time:{
                    type:Date,
                    default:Date.now(),
                    required:true
                }
            }
        ]
    
})

export default chatSchema;


