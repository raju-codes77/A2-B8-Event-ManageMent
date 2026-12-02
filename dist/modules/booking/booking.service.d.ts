import { IBooking } from "./booking.interface";
declare const createBooking: (booking: IBooking, userId: number) => Promise<any>;
declare const getBookings: (userId: number) => Promise<any[]>;
declare const cancelBooking: (bookingId: number, userId: number) => Promise<any>;
export declare const bookingService: {
    createBooking: typeof createBooking;
    getBookings: typeof getBookings;
    cancelBooking: typeof cancelBooking;
};
export {};
//# sourceMappingURL=booking.service.d.ts.map