import React, { useState, useEffect } from 'react';
import { api } from '~/utils/api';
import { Calendar } from '~/components/ui/calendar';
import { format, isSameMonth, isSameDay } from 'date-fns';
import { Card, CardContent } from '~/components/ui/card';
import { CalendarIcon, Clock, MapPin, Tag } from 'lucide-react';

interface Booking {
  id: number;
  BookingDate: string;
  BookingType: 'marriagereceptionengagement' | 'lastrites' | 'other';
  BookingNote: string;
  BookingTime: "morning_to_evening" | "evening_to_night";
}

const Booking = () => {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [highlightedDates, setHighlightedDates] = useState<Date[]>([]);

  // Use TRPC query to fetch data
  const { data: hallBookings, isLoading } = api.hallBooking.getAllHallBookingsCalendar.useQuery();

  // Effect to filter bookings and highlight dates
  useEffect(() => {
    if (hallBookings) {
      setBookings(hallBookings);
      const datesWithBookings = hallBookings.map((booking) => new Date(booking.BookingDate));
      setHighlightedDates(datesWithBookings);
    } else {
      setBookings([]);
      setHighlightedDates([]);
    }
  }, [hallBookings]);

  const selectedBookings = bookings.filter((booking) => 
    selectedDate && isSameDay(new Date(booking.BookingDate), selectedDate)
  );

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto animate-in fade-in zoom-in-95 duration-500">
      <div className="text-center mb-10 space-y-2">
        <h1 className="text-3xl md:text-5xl font-bold bg-linear-to-r from-orange-400 to-yellow-500 bg-clip-text text-transparent">
          ಹಾಲ್ ಬುಕಿಂಗ್ ಕ್ಯಾಲೆಂಡರ್
        </h1>
        <p className='text-gray-400'>ಬುಕಿಂಗ್‌ಗಳನ್ನು ಪರಿಶೀಲಿಸಲು ದಿನಾಂಕದ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 flex justify-center">
          <Card className="p-2 border-white/10 bg-black/40 backdrop-blur-xl shadow-2xl overflow-hidden rounded-2xl w-full max-w-sm">
            <CardContent className="p-4">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                className="w-full text-white"
                modifiers={{ highlight: highlightedDates }}
                modifiersClassNames={{ 
                  highlight: "bg-orange-500/20 text-orange-400 font-bold border border-orange-500/30",
                  selected: "bg-orange-500 text-white hover:bg-orange-600 hover:text-white"
                }}
              />
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <CalendarIcon className="text-orange-400 w-6 h-6" />
            <h2 className="text-2xl font-bold text-white">
              {selectedDate ? format(selectedDate, 'dd MMMM yyyy') : 'No date selected'}
            </h2>
          </div>
          
          {isLoading ? (
            <div className="p-8 text-center text-gray-500 animate-pulse">Loading bookings...</div>
          ) : (
            <div className="space-y-4">
              {selectedBookings.length === 0 ? (
                <div className="bg-black/20 border border-white/5 rounded-xl p-8 text-center text-gray-400 flex flex-col items-center justify-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center">
                    <CalendarIcon className="w-6 h-6 text-gray-500" />
                  </div>
                  <p>ಈ ದಿನಕ್ಕೆ ಯಾವುದೇ ಬುಕಿಂಗ್ ಇಲ್ಲ (No bookings for this date)</p>
                </div>
              ) : (
                selectedBookings.map((booking) => (
                  <Card key={booking.id} className="border-white/10 bg-black/40 backdrop-blur-xs overflow-hidden hover:border-orange-500/30 transition-colors">
                    <div className="absolute top-0 left-0 w-1 h-full bg-linear-to-b from-orange-400 to-yellow-500" />
                    <CardContent className="p-6">
                      <div className="flex flex-col md:flex-row justify-between gap-4">
                        <div className="space-y-4 flex-1">
                          <div>
                            <p className="text-orange-400 text-sm font-bold uppercase tracking-wider mb-1">Event Note</p>
                            <h3 className="text-xl md:text-2xl font-bold text-white">{booking.BookingNote}</h3>
                          </div>
                          <div className="flex flex-wrap gap-4 text-sm">
                            <div className="flex items-center gap-2 text-gray-300 bg-white/5 px-3 py-1.5 rounded-full">
                              <Tag className="w-4 h-4 text-purple-400" />
                              {booking.BookingType === 'marriagereceptionengagement' ? 'ಮದುವೆ/ಆರತಕ್ಷತೆ' :
                               booking.BookingType === 'lastrites' ? 'ಉತ್ತರಕ್ರಿಯೆ' : 'ಇತರ'}
                            </div>
                            <div className="flex items-center gap-2 text-gray-300 bg-white/5 px-3 py-1.5 rounded-full">
                              <Clock className="w-4 h-4 text-blue-400" />
                              {booking.BookingTime === 'morning_to_evening' ? 'ಬೆಳಿಗ್ಗೆ - ಸಂಜೆ (Morning-Evening)' : 'ಸಂಜೆ - ರಾತ್ರಿ (Evening-Night)'}
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Booking;
