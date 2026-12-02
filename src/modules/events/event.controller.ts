import { RequestHandler } from "express";
import { eventService } from "./event.service";

const createEvent: RequestHandler = async (req, res) => {
       try {
             const result=await eventService.createEvent(req.body); 
             res.status(201).send({
              success:true,
              message:"Event created successfully",
              data:result,
            });
       } catch (error) {
              res.status(500).send({
              success:false,
              message:error instanceof Error ?error.message:"something went wrong",
              data:error,
            })
       }
};

const getEvents: RequestHandler = async (req, res) => {
       try {
             const result=await eventService.getEvents(req.query.search as string);      
             res.status(200).send({
              success:true,
              message:"Events retrieved successfully",
              data:result,
            });
       } catch (error) {
              res.status(500).send({
              success:false,
              message:error instanceof Error ?error.message:"something went wrong",
              data:error,
            })
       }
};

//update event

const updateEvent: RequestHandler = async (req, res) => {    
       try{
              const id=req.params.id;

              const result=await eventService.updateEvent(Number(id),req.body);
              res.status(200).send({
              success:true,
              message:"Event updated successfully",
              data:result,
            });
       }catch(error){
              res.send({
              success:false,
              message:error instanceof Error ?error.message:"something went wrong",
              data:error,
            })
       }
}

//delete event
const deleteEvent: RequestHandler = async (req, res) => {    
       try{
              const id=req.params.id;   
                const result=await eventService.deleteEvent(Number(id));
              res.status(200).send({
              success:true,
              message:"Event deleted successfully",
              data:result,
            });
       }catch(error){
              res.send({
              success:false,       
       message:error instanceof Error ?error.message:"something went wrong",
              data:error,
            })
       }
}  

// Get Single Event by ID
const getEventById: RequestHandler = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const result = await eventService.getEventById(id);
    res.status(200).send({
      success:true,
      message:"Event retrieved successfully",
      data:result,
    });
  } catch (error) {
    res.send({
      success:false,
      message:error instanceof Error ?error.message:"something went wrong",
      data:error,
    });
  }
};

export const eventController = { createEvent, getEvents, updateEvent, deleteEvent, getEventById };