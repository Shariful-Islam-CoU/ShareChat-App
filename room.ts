import { User } from "./user"
export class Room{
    public roomName:string
    public users?: Map<string,string>

    constructor(roomName:string){
        this.roomName=roomName 
        this.users=new Map<string,string>
    }
}