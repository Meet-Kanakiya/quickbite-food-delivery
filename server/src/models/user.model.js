import mongoose from "mongoose";

export const USER_ROLES = ["customer", "restaurantOwner", "admin"];

const userSchema = new mongoose.Schema(
    {
        name: {
            type:String,
            required:true,
            trim: true,
        },
        email : {
            type:String,
            required : true,
            trim : true,
            unique : true,
            lowercase : true,
        },
        password : {
            type:String,
            required : true,
            select: false,
        },
        phoneNumber :{
            type:String,
            unique:true,
            trim:true,
            required:true,
        },
        profileImage:{
            type:String,
            default:"",
        },
        role:{
            type:String,
            enum:USER_ROLES,
            default:"customer",
            required:true,
        },
        isEmailVerified:{
            type:Boolean,
            default:false,
        },
        isActive:{
            type:Boolean,
            default:true,
        },
    },
    {
        timestamps : true,
        toJSON: {
            transform: (_doc, ret) => {
                delete ret.password;
                return ret;
            },
        },
        toObject: {
            transform: (_doc, ret) => {
                delete ret.password;
                return ret;
            },
        },
    }
);

const User = mongoose.model("User",userSchema);

export default User;