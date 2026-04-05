import { z } from "zod";
import { createTRPCRouter, adminProcedure, publicProcedure } from "~/server/api/trpc";

export const hallBookingRouter = createTRPCRouter({
  addHallBooking: adminProcedure
    .input(
      z.object({
        BookingDate: z.string(),
        BookingType: z.enum(["marriagereceptionengagement", "lastrites", "other"]),
        BookingNote: z.string(),
        BookingTime: z.enum(["morning_to_evening", "evening_to_night"]),

      })
    )
    .mutation(async ({ input, ctx }) => {
      const hallBooking = await ctx.db.hallBooking.create({
        data: {
          BookingDate: input.BookingDate,
          BookingType: input.BookingType,
          BookingNote: input.BookingNote,
          BookingTime: input.BookingTime,
        },
      });
      return hallBooking;
    }),
    getAllHallBookings: adminProcedure
    .input(
      z.object({
        limit: z.number().min(1).default(10),
      })
    )
    .query(async ({ ctx, input }) => {
      return await ctx.db.hallBooking.findMany({
        orderBy: { BookingDate: "desc" },
        take: input.limit,
      });
    }),

    getAllHallBookingsCalendar: publicProcedure.query(async ({ ctx }) => {
      const booking = await ctx.db.hallBooking.findMany();
      return booking ?? [];
    }),
  
  deleteHallBooking: adminProcedure
  .input(
    z.object({
      id: z.number().min(1, "Booking ID is required"),
    })
  )
  .mutation(async ({ ctx, input }) => {
    await ctx.db.hallBooking.delete({
      where: { id: input.id },
    });

    return { message: "Booking deleted successfully" };
  }),
});
