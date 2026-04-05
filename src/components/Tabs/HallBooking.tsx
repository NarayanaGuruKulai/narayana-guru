import React, { useState } from "react";
import { api } from "~/utils/api";
import { toast } from "sonner";
import { MdDelete } from "react-icons/md";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/components/ui/table";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "~/components/ui/dialog";
import { ScrollArea } from "~/components/ui/scroll-area";

const HallBooking: React.FC = () => {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [formData, setFormData] = useState<{
    BookingDate: string;
    BookingType: "marriagereceptionengagement" | "lastrites" | "other";
    BookingNote: string;
    BookingTime: "morning_to_evening" | "evening_to_night";
  }>({
    BookingDate: "",
    BookingType: "marriagereceptionengagement",
    BookingNote: "",
    BookingTime: "morning_to_evening",
  });

  const [isDeletePopupOpen, setIsDeletePopupOpen] = useState(false);
  const [selectedHallBookingId, setSelectedHallBookingId] = useState<number | null>(null);
  const { BookingDate, BookingType, BookingNote, BookingTime } = formData;
  const [limit, setLimit] = useState(10);
  
  const deleteHallBooking = api.hallBooking.deleteHallBooking.useMutation();
  const addHallBooking = api.hallBooking.addHallBooking.useMutation();
  const { data: hallBookings, refetch, isLoading } = api.hallBooking.getAllHallBookings.useQuery({ limit });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleDeleteClick = (id: number) => {
    setSelectedHallBookingId(id);
    setIsDeletePopupOpen(true);
  };

  const handlePopupClose = () => {
    setIsPopupOpen(false);
    setFormData({
      BookingDate: "",
      BookingType: "marriagereceptionengagement",
      BookingNote: "",
      BookingTime: "morning_to_evening",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!BookingDate || !BookingTime || !BookingNote) {
      toast.error("Please fill in all the required fields.");
      return;
    }
    setIsSubmitting(true);
    try {
      await addHallBooking.mutateAsync(formData);
      handlePopupClose();
      void refetch();
      toast.success("Hall Booking Added Successfully");
    } catch {
      toast.error("Error adding Hall Booking");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedHallBookingId) return;
    try {
      await deleteHallBooking.mutateAsync({ id: selectedHallBookingId });
      toast.success('Booking deleted successfully');
      setSelectedHallBookingId(null);
      setIsDeletePopupOpen(false);
      void refetch();
    } catch {
      toast.error('Failed to delete the entry');
    }
  };

  const handleShowMore = () => {
    setLimit((prev) => prev + 10);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <div className="p-2 space-y-6 animate-in fade-in zoom-in-95 duration-300 w-full text-white">
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-black/20 p-4 rounded-xl border border-white/5">
        <div className="flex gap-3">
          <Button onClick={() => setIsPopupOpen(true)} className="bg-linear-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-black font-bold border-0 shadow-lg">
            ಬುಕಿಂಗ್ ಸೇರಿಸಿ (Add Booking)
          </Button>
          <Button variant="outline" onClick={handleShowMore} className="border-white/10 hover:bg-white/5 text-white">
            ಹೆಚ್ಚು ತೋರಿಸು (Show More)
          </Button>
        </div>
        <div className="text-sm text-gray-400">
           Active Bookings: <span className="text-orange-400 font-bold">{hallBookings?.length ?? 0}</span>
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-black/20 backdrop-blur-xs overflow-hidden">
        <ScrollArea className="h-[600px] w-full">
          <Table>
            <TableHeader className="bg-black/40 sticky top-0 z-10">
              <TableRow className="border-b-white/10 hover:bg-transparent">
                <TableHead className="text-gray-300">ದಿನಾಂಕ (Date)</TableHead>
                <TableHead className="text-gray-300">ಪ್ರಕಾರ (Type)</TableHead>
                <TableHead className="text-gray-300">ವಿವರ (Note)</TableHead>
                <TableHead className="text-gray-300">ಸಮಯ (Time)</TableHead>
                <TableHead className="text-gray-300 text-center w-24">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={5} className="text-center p-8 text-gray-500">Loading...</TableCell></TableRow>
              ) : hallBookings?.map((entry) => (
                <TableRow key={entry.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <TableCell className="font-mono text-sm text-white">{entry.BookingDate}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase border ${entry.BookingType === 'marriagereceptionengagement' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' : entry.BookingType === 'lastrites' ? 'bg-gray-500/10 text-gray-400 border-gray-500/20' : 'bg-blue-500/10 text-blue-400 border-blue-500/20'}`}>
                        {entry.BookingType === 'marriagereceptionengagement' ? 'ಮದುವೆ/ಇತರ' : entry.BookingType === 'lastrites' ? 'ಉತ್ತರಕ್ರಿಯೆ' : 'ಇತರ'}
                    </span>
                  </TableCell>
                  <TableCell className="text-gray-300 max-w-[200px] truncate">{entry.BookingNote}</TableCell>
                  <TableCell className="text-xs text-gray-400">
                    {entry.BookingTime === 'morning_to_evening' ? '🌞 ಬೆಳಿಗ್ಗೆ - ಸಂಜೆ' : '🌙 ಸಂಜೆ - ರಾತ್ರಿ'}
                  </TableCell>
                  <TableCell className="text-center">
                    <Button variant="ghost" size="icon" onClick={() => handleDeleteClick(entry.id)} className="text-red-400 hover:text-red-500 hover:bg-red-500/10">
                      <MdDelete className="h-5 w-5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {hallBookings?.length === 0 && (
                <TableRow><TableCell colSpan={5} className="text-center p-8 text-gray-500">No bookings found</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </div>

      <Dialog open={isPopupOpen} onOpenChange={setIsPopupOpen}>
        <DialogContent className="bg-zinc-900 border border-zinc-800 text-white sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-orange-400">ಹಾಲ್ ಬುಕಿಂಗ್ ಸೇರಿಸಿ</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div className="space-y-4">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">ಬುಕಿಂಗ್ ದಿನಾಂಕ (Date)</label>
                <Input type="date" name="BookingDate" value={BookingDate} onChange={handleInputChange} className="bg-black/50 border-white/10 text-white focus:border-orange-500/50" required />
              </div>
              
              <div>
                <label className="text-xs text-gray-400 mb-1 block">ಬುಕಿಂಗ್ ಪ್ರಕಾರ (Type)</label>
                <select name="BookingType" value={BookingType} onChange={handleInputChange} className="w-full bg-black/50 border border-white/10 rounded-md p-2 text-sm text-white focus:outline-hidden focus:border-orange-500/50">
                  <option value="marriagereceptionengagement">ಮದುವೆ/ಆರತಕ್ಷತೆ/ನಿಶ್ಚಿತಾರ್ಥ</option>
                  <option value="lastrites">ಉತ್ತರಕ್ರಿಯೆ</option>
                  <option value="other">ಇತರ</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-1 block">ವಿವರ (Note)</label>
                <Input type="text" name="BookingNote" placeholder="Event Details" value={BookingNote} onChange={handleInputChange} className="bg-black/50 border-white/10 text-white focus:border-orange-500/50" required />
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-1 block">ಬುಕಿಂಗ್ ಸಮಯ (Time)</label>
                <select name="BookingTime" value={BookingTime} onChange={handleInputChange} className="w-full bg-black/50 border border-white/10 rounded-md p-2 text-sm text-white focus:outline-hidden focus:border-orange-500/50">
                  <option value="morning_to_evening">ಬೆಳಿಗ್ಗೆಯಿಂದ ಸಂಜೆಯವರೆಗೆ</option>
                  <option value="evening_to_night">ಸಂಜೆಯಿಂದ ರಾತ್ರಿ</option>
                </select>
              </div>
            </div>
            <DialogFooter className="pt-4">
              <Button type="submit" disabled={isSubmitting} className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold">
                {isSubmitting ? "ಸಮರ್ಪಿಸುತ್ತಿದೆ..." : "ಸಮರ್ಪಿಸಿ (Submit)"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeletePopupOpen} onOpenChange={setIsDeletePopupOpen}>
        <DialogContent className="bg-zinc-900 border border-zinc-800 text-white sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="text-xl">Are you absolutely sure?</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-gray-400">This action cannot be undone. This will permanently delete the booking.</p>
          </div>
          <DialogFooter className="flex gap-2 sm:justify-between">
            <Button variant="ghost" onClick={() => setIsDeletePopupOpen(false)} className="text-gray-300 hover:text-white hover:bg-white/10 border border-white/10">Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteConfirm} className="bg-red-500 hover:bg-red-600 text-white">Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default HallBooking;
