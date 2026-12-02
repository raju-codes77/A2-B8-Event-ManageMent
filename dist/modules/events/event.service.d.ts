import { IEvent } from "./event.interface";
declare const createEvent: (payload: IEvent, organizerId: number) => Promise<any>;
declare const getEvents: (search?: string) => Promise<any[]>;
declare const updateEvent: (id: number, payload: Partial<IEvent>, userId: number) => Promise<any>;
declare const deleteEvent: (id: number, userId: number) => Promise<null>;
declare const getEventById: (id: number) => Promise<any>;
export declare const eventService: {
    createEvent: typeof createEvent;
    getEvents: typeof getEvents;
    updateEvent: typeof updateEvent;
    deleteEvent: typeof deleteEvent;
    getEventById: typeof getEventById;
};
export {};
//# sourceMappingURL=event.service.d.ts.map