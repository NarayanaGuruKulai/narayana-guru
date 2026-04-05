import React, { useState } from "react";
import { api } from "~/utils/api";
import { toast } from "sonner";
import { MdDelete } from "react-icons/md";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/components/ui/table";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "~/components/ui/dialog";
import { ScrollArea } from "~/components/ui/scroll-area";

const Ledger: React.FC = () => {
  const addLedger = api.ledger.addLedger.useMutation();
  const deleteLedger = api.ledger.deleteLedger.useMutation();
  
  const [limit, setLimit] = useState(10);
  const { data: incomingLedger, refetch: refetchIncoming, isLoading: incomingLoading } = api.ledger.getAllLedger.useQuery({
    type: "incoming",
    limit,
  });

  const { data: outgoingLedger, refetch: refetchOutgoing, isLoading: outgoingLoading } = api.ledger.getAllLedger.useQuery({
    type: "outgoing",
    limit,
  });

  const [isDeletePopupOpen, setIsDeletePopupOpen] = useState(false);
  const [selectedLedgerId, setSelectedLedgerId] = useState<number | null>(null);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [date, setDate] = useState<string>("");
  const [transactionType, setTransactionType] = useState<"incoming" | "outgoing">("incoming");
  const [transactionHeader, setTransactionHeader] = useState<string>("");
  const [amount, setAmount] = useState<number | "">("");
  const [receiptno, setReceiptNo] = useState<number | "">("");

  const handlePopupClose = () => {
    setIsPopupOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setDate("");
    setTransactionHeader("");
    setAmount("");
    setReceiptNo("");
  };

  const handleDeleteClick = (id: number) => {
    setSelectedLedgerId(id);
    setIsDeletePopupOpen(true);
  };

  const handleShowMore = () => {
    setLimit((prev) => prev + 10);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedLedgerId) return;
    try {
      await deleteLedger.mutateAsync({ id: selectedLedgerId });
      toast.success("Ledger entry deleted successfully");
      setIsDeletePopupOpen(false);
      void refetchIncoming();
      void refetchOutgoing();
    } catch {
      toast.error("Failed to delete the entry");
    }
  };

  const incomingOptions = [
    "ವಿದ್ಯಾ ನಿಧಿ",
    "ಗುರುಪೂಜೆ",
    "ಸಹಾಯಧನ",
    "ವಾರ್ಷಿಕೋತ್ಸವ / ಗುರುಜಯಂತಿ / ಭಜನಾಮಂಗಲೋತ್ಸವ",
    "ಶಾಶ್ವತ ಪೂಜೆ",
    "ಇತರ ಆದಾಯ",
    "ವಿದ್ಯಾರ್ಥಿ ವೇತನ",
    "ಬ್ಯಾಂಕ್",
    "ಕಾಣಿಕೆ ಡಬ್ಬಿ",
    "ಬಡ್ಡಿ",
    "ಡಿವಿಡೆಂಡ್",
  ];

  const outgoingOptions = [
    "ಕಟ್ಟಡ ನಿರ್ವಹಣೆ",
    "ಸಿಬ್ಬಂದಿ ವೇತನ",
    "ವಿದ್ಯಾರ್ಥಿ ವೇತನ",
    "ವಿದ್ಯುತ್ ಬಿಲ್",
    "ವಿದ್ಯುತ್ ನಿರ್ವಹಣೆ",
    "ಶುಚಿತ್ವ / ಕೂಲಿ",
    "ಸಹಾಯಧನ/ಜาಹಿರಾತು",
    "ಪೀಠೋಪಕರಣ / ಖರೀದಿ / ಇತ್ಯಾದಿ ವಸ್ತು ಖರೀದಿ",
    "ಮುದ್ರಣ/ಜೆರಾಕ್ಸ್ / ಟಪಾಲು / ಸ್ಟೇಷನರಿ",
    "ದಿನಪತ್ರಿಕೆ / ಬಿಲ್",
    "ಜನರೇಟರ್ ನಿರ್ವಹಣೆ",
    "ಅಭಿನಂದನೆ / ಗೌರವ ಪುರಸ್ಕಾರ",
    "ಲೆಕ್ಕ ಪರಿಶೋಧಕರ ವೆಚ್ಚು",
    "ಪೂಜಾ ಸಾಮಗ್ರಿ",
    "ವಾರ್ಷಿಕೋತ್ಸವ ಹಾಗು ಇನಿತ ಕಾರ್ಯಕ್ರಮ ಖರ್ಚು",
    "ಕಟ್ಟಡ ತೆರಿಗೆ",
    "ಮಹಾಸಭೆ ಖರ್ಚು",
    "ಇತರ ಖರ್ಚು",
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !transactionHeader || amount === "" || receiptno === "") {
        toast.error("Please fill all fields");
        return;
    }
    setIsSubmitting(true);
    try {
      await addLedger.mutateAsync({
        date,
        TransactionType: transactionType,
        TransactionHeader: transactionHeader,
        Amount: Number(amount),
        ReceiptNumber: Number(receiptno),
      });
      toast.success("Ledger entry added successfully");
      handlePopupClose();
      void refetchIncoming();
      void refetchOutgoing();
    } catch {
      toast.error("Error adding ledger entry");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-2 space-y-6 animate-in fade-in zoom-in-95 duration-300 w-full text-white">
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-black/20 p-4 rounded-xl border border-white/5">
        <div className="flex gap-3">
          <Button onClick={() => setIsPopupOpen(true)} className="bg-linear-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-black font-bold border-0 shadow-lg">
            ಲೆಡ್ಜರ್ ಸೇರಿಸಿ (Add Entry)
          </Button>
          <Button variant="outline" onClick={handleShowMore} className="border-white/10 hover:bg-white/5 text-white">
            ಹೆಚ್ಚು ತೋರಿಸು (Show More)
          </Button>
        </div>
        <div className="text-sm text-gray-400">
           Showing last <span className="text-orange-400 font-bold">{limit}</span> records
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Incoming Table */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-green-400 border-l-4 border-green-500 pl-3">ಆದಾಯ (Income)</h3>
          <div className="rounded-xl border border-white/10 bg-black/20 backdrop-blur-xs overflow-hidden">
            <ScrollArea className="h-[500px]">
              <Table>
                <TableHeader className="bg-black/40 sticky top-0 z-10">
                  <TableRow className="border-b-white/10 hover:bg-transparent">
                    <TableHead className="text-gray-300">ವಿವರ (Header)</TableHead>
                    <TableHead className="text-gray-300 text-center">ರಶೀದಿ (Receipt)</TableHead>
                    <TableHead className="text-gray-300">ದಿನಾಂಕ (Date)</TableHead>
                    <TableHead className="text-gray-300 text-right">ಮೊತ್ತ (Amount)</TableHead>
                    <TableHead className="text-gray-300 text-center w-12">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {incomingLoading ? (
                    <TableRow><TableCell colSpan={5} className="text-center p-8 text-gray-500">Loading...</TableCell></TableRow>
                  ) : incomingLedger?.map((entry) => (
                    <TableRow key={entry.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <TableCell className="font-medium text-white max-w-[150px] truncate">{entry.TransactionHeader}</TableCell>
                      <TableCell className="text-center font-mono text-gray-400">{entry.ReceiptNumber}</TableCell>
                      <TableCell className="text-gray-400 whitespace-nowrap text-xs">{entry.date}</TableCell>
                      <TableCell className="text-right font-bold text-green-400">₹{entry.Amount}</TableCell>
                      <TableCell className="text-center">
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteClick(entry.id)} className="text-red-400 hover:text-red-500 hover:bg-red-500/10">
                          <MdDelete className="h-5 w-5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {incomingLedger?.length === 0 && (
                    <TableRow><TableCell colSpan={5} className="text-center p-8 text-gray-500">No records found</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </ScrollArea>
          </div>
        </div>

        {/* Outgoing Table */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-red-400 border-l-4 border-red-500 pl-3">ವೆಚ್ಚ (Expense)</h3>
          <div className="rounded-xl border border-white/10 bg-black/20 backdrop-blur-xs overflow-hidden">
            <ScrollArea className="h-[500px]">
              <Table>
                <TableHeader className="bg-black/40 sticky top-0 z-10">
                  <TableRow className="border-b-white/10 hover:bg-transparent">
                    <TableHead className="text-gray-300">ವಿವರ (Header)</TableHead>
                    <TableHead className="text-gray-300 text-center">ರಶೀದಿ (Receipt)</TableHead>
                    <TableHead className="text-gray-300">ದಿನಾಂಕ (Date)</TableHead>
                    <TableHead className="text-gray-300 text-right">ಮೊತ್ತ (Amount)</TableHead>
                    <TableHead className="text-gray-300 text-center w-12">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {outgoingLoading ? (
                    <TableRow><TableCell colSpan={5} className="text-center p-8 text-gray-500">Loading...</TableCell></TableRow>
                  ) : outgoingLedger?.map((entry) => (
                    <TableRow key={entry.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <TableCell className="font-medium text-white max-w-[150px] truncate">{entry.TransactionHeader}</TableCell>
                      <TableCell className="text-center font-mono text-gray-400">{entry.ReceiptNumber}</TableCell>
                      <TableCell className="text-gray-400 whitespace-nowrap text-xs">{entry.date}</TableCell>
                      <TableCell className="text-right font-bold text-red-400">₹{entry.Amount}</TableCell>
                      <TableCell className="text-center">
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteClick(entry.id)} className="text-red-400 hover:text-red-500 hover:bg-red-500/10">
                          <MdDelete className="h-5 w-5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {outgoingLedger?.length === 0 && (
                    <TableRow><TableCell colSpan={5} className="text-center p-8 text-gray-500">No records found</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </ScrollArea>
          </div>
        </div>
      </div>

      <Dialog open={isPopupOpen} onOpenChange={setIsPopupOpen}>
        <DialogContent className="bg-zinc-900 border border-zinc-800 text-white sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-orange-400 font-hindi">ಲೆಡ್ಜರ್ ಎಂಟ್ರಿ ಸೇರಿಸಿ</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">ದಿನಾಂಕ (Date)</label>
                <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="bg-black/50 border-white/10 text-white focus:border-orange-500/50" />
              </div>
              
              <div>
                <label className="text-xs text-gray-400 mb-1 block">ಪ್ರಕಾರ (Type)</label>
                <select value={transactionType} onChange={(e) => { setTransactionType(e.target.value as "incoming" | "outgoing"); setTransactionHeader(""); }} className="w-full bg-black/50 border border-white/10 rounded-md p-2 text-sm text-white focus:outline-hidden focus:border-orange-500/50">
                  <option value="incoming">ಆದಾಯ (Income)</option>
                  <option value="outgoing">ವೆಚ್ಚ (Expense)</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-1 block">ವಿಷಯ (Header)</label>
                <select value={transactionHeader} onChange={(e) => setTransactionHeader(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-md p-2 text-sm text-white focus:outline-hidden focus:border-orange-500/50">
                  <option value="">Select Option</option>
                  {(transactionType === "incoming" ? incomingOptions : outgoingOptions).map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-1 block">ರಶೀದಿ ಸಂಖ್ಯೆ (Receipt No)</label>
                <Input type="number" placeholder="Enter Receipt No" value={receiptno} onChange={(e) => setReceiptNo(e.target.value ? parseInt(e.target.value) : "")} className="bg-black/50 border-white/10 text-white focus:border-orange-500/50" />
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-1 block">ಮೊತ್ತ (Amount)</label>
                <Input type="number" placeholder="Enter Amount" value={amount} onChange={(e) => setAmount(e.target.value ? parseInt(e.target.value) : "")} className="bg-black/50 border-white/10 text-white focus:border-orange-500/50" />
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
            <p className="text-gray-400">This action cannot be undone. This will permanently delete the ledger entry from the database.</p>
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

export default Ledger;
