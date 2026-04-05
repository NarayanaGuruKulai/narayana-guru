import React, { useState } from "react";
import { api } from "~/utils/api";
import { toast } from "sonner";
import { MdDelete } from "react-icons/md";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/components/ui/table";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "~/components/ui/dialog";
import { ScrollArea } from "~/components/ui/scroll-area";

const Bhajane: React.FC = () => {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [name, setName] = useState<string>("");
  const [date, setDate] = useState<string>("");
  const [limit, setLimit] = useState(10);
  
  const deleteBhajane = api.bhajane.deleteBhajane.useMutation();
  const [isDeletePopupOpen, setIsDeletePopupOpen] = useState(false);
  const [selectedBhajaneId, setSelectedBhajaneId] = useState<number | null>(null);
  const addBhajane = api.bhajane.addBhajane.useMutation();
  
  const { data: bhajane, refetch, isLoading } = api.bhajane.getAllBhajane.useQuery({
    limit,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePopupClose = () => {
    setIsPopupOpen(false);
    setName("");
    setDate("");
  };

  const handleShowMore = () => {
    setLimit((prev) => prev + 10);
  };

  const handleDeleteClick = (id: number) => {
    setSelectedBhajaneId(id);
    setIsDeletePopupOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedBhajaneId) return;
    try {
      await deleteBhajane.mutateAsync({ id: selectedBhajaneId });
      toast.success('Bhajane entry deleted successfully');
      setIsDeletePopupOpen(false);
      void refetch();
    } catch {
      toast.error('Failed to delete the entry');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validName = name ?? "";
    const validDate = date ?? "";

    if (!validName.trim() || !validDate) {
      toast.error("Please fill in all the required fields.");
      return;
    }

    const nameEntries = validName
      .split(/\d+[\.\)]?/) // Improved split regex to handle "1." or "1)" 
      .map((entry) => entry.trim())
      .filter((entry) => entry.length > 0);

    if (nameEntries.length === 0) {
      toast.error("Please enter valid names.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (nameEntries.length > 1) {
        for (const entryName of nameEntries) {
          await addBhajane.mutateAsync({ name: entryName, date: validDate });
        }
        toast.success(`${nameEntries.length} entries processed and uploaded`);
      } else {
        await addBhajane.mutateAsync({ name: nameEntries[0] ?? validName, date: validDate });
        toast.success("Entry added successfully");
      }
      handlePopupClose();
      void refetch();
    } catch {
      toast.error("Error adding Bhajane");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-2 space-y-6 animate-in fade-in zoom-in-95 duration-300 w-full text-white">
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-black/20 p-4 rounded-xl border border-white/5">
        <div className="flex gap-3">
          <Button onClick={() => setIsPopupOpen(true)} className="bg-linear-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-black font-bold border-0 shadow-lg">
            ಭಜನೆ ಸೇರಿಸಿ (Add Bhajane)
          </Button>
          <Button variant="outline" onClick={handleShowMore} className="border-white/10 hover:bg-white/5 text-white">
            ಹೆಚ್ಚು ತೋರಿಸು (Show More)
          </Button>
        </div>
        <div className="text-sm text-gray-400">
           Total Records: <span className="text-orange-400 font-bold">{bhajane?.length ?? 0}</span>
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-black/20 backdrop-blur-xs overflow-hidden">
        <ScrollArea className="h-[600px] w-full">
          <Table>
            <TableHeader className="bg-black/40 sticky top-0 z-10">
              <TableRow className="border-b-white/10 hover:bg-transparent">
                <TableHead className="text-gray-300">ಹೆಸರು (Name)</TableHead>
                <TableHead className="text-gray-300 text-center">ದಿನಾಂಕ (Date)</TableHead>
                <TableHead className="text-gray-300 text-center w-24">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={3} className="text-center p-8 text-gray-500">Loading...</TableCell></TableRow>
              ) : bhajane?.map((entry) => (
                <TableRow key={entry.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <TableCell className="font-medium text-white">{entry.name}</TableCell>
                  <TableCell className="text-center text-gray-400 font-mono text-sm">{entry.date}</TableCell>
                  <TableCell className="text-center">
                    <Button variant="ghost" size="icon" onClick={() => handleDeleteClick(entry.id)} className="text-red-400 hover:text-red-500 hover:bg-red-500/10">
                      <MdDelete className="h-5 w-5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {bhajane?.length === 0 && (
                <TableRow><TableCell colSpan={3} className="text-center p-8 text-gray-500">No records found</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </div>

      <Dialog open={isPopupOpen} onOpenChange={setIsPopupOpen}>
        <DialogContent className="bg-zinc-900 border border-zinc-800 text-white sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-orange-400">ಭಜನೆ ಸೇರಿಸಿ</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div className="space-y-4">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">ಹೆಸರು (Names)</label>
                <textarea
                  placeholder="You can paste multiple names like 1. Name1 2. Name2"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-md p-2 text-sm text-white focus:outline-hidden focus:border-orange-500/50 min-h-[120px]"
                  required
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">ದಿನಾಂಕ (Date)</label>
                <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="bg-black/50 border-white/10 text-white focus:border-orange-500/50" required />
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
            <p className="text-gray-400">This action cannot be undone. This will permanently delete the entry.</p>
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

export default Bhajane;
