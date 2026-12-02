import { RequestHandler } from "express";
import { passwordHelpers } from "../../utils/passwordHelper";
import { pool } from "../../config/db";
import { authService } from './auth.service';

const register:RequestHandler=async(req,res,next)=>{
       try {
            const{name,email,password,role}=req.body;  

            const result=await authService.register(req.body)
           

            res.status(201).send({
              success:true,
              message:"User Registered Successfully",
              data:result
            })
       } catch (error) {
              
           next(error);
       }
};

const login:RequestHandler=async(req,res,next)=>{
       try {
              const {email,password}=req.body;
              const {user,token}=await authService.login(email,password);

              
            res.status(200).send({
              success:true,
              message:"User Login Successfully",
              data:{user,token}
            })

       } catch (error) {
              next(error);

       }
}

export const authController={register,login};