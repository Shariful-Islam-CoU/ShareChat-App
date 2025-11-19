 import mongoose from "../userdata";

const user_schema=new mongoose.Schema({

    username:{
        type:String,
        required:true
    },
    password:{
        type: String,
        required:true
    },
    newMessageNumber:[
        {
            friendName:{
                type:String,
            },
            newMessageCount:{
                type:Number,
                default:0
            }
        }
    ]

})

export default user_schema;