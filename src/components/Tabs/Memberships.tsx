import React, { useState } from 'react';
import UploadComponent from '../UploadComponent';
import { api } from '~/utils/api';
import Image from 'next/image';
import { MdDelete } from 'react-icons/md';
import { toast } from 'sonner';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '~/components/ui/dialog';

type Member = {
  id: number;
  name: string;
  address: string;
  date: string;
  type: 'ajeeva' | 'poshaka' | 'mrutha';
  receiptno: number;
  photo: string;
};

const Memberships: React.FC = () => {
  const addMember = api.memberships.addMember.useMutation();
  const updateMembership = api.memberships.updateMembership.useMutation();
  const updateMembershipwithPhoto = api.memberships.updateMembershipwithPhoto.useMutation();
  const deleteMember = api.memberships.deleteMembership.useMutation();
  const { data: members, isLoading: membersLoading, isError: membersError, refetch } = api.memberships.getAllMembers.useQuery<Member[]>();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeletePopupOpen, setIsDeletePopupOpen] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState<number | null>(null);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  
  const [newImage, setNewImage] = useState<string>('');
  const [uploadUrl, setUploadUrl] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [address, setAddress] = useState<string>('');
  const [date, setDate] = useState<string>('');
  const [type, setType] = useState<'ajeeva' | 'poshaka' | 'mrutha'>('ajeeva');
  const [receiptno, setReceiptNo] = useState<number | ''>('');
  
  const [nameSearch, setNameSearch] = useState<string>('');
  const [receiptNoSearch, setReceiptNoSearch] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [currentId, setCurrentId] = useState<number | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);

  const handleUploadComplete = (url: string) => setUploadUrl(url);

  const handleAddEventClick = () => {
    setIsEditMode(false);
    resetForm();
    setIsPopupOpen(true);
  };

  const handlePopupClose = () => {
    setIsPopupOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setCurrentId(null);
    setName('');
    setAddress('');
    setDate('');
    setType('ajeeva');
    setReceiptNo('');
    setUploadUrl('');
    setNewImage('');
  };

  const handleDeleteClick = (id: number) => {
    setSelectedMemberId(id);
    setIsDeletePopupOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedMemberId) return;
    try {
      await deleteMember.mutateAsync({ id: selectedMemberId });
      toast.success('Member deleted successfully');
      setSelectedMemberId(null);
      setIsDeletePopupOpen(false);
      void refetch();
    } catch {
      toast.error('Failed to delete the member');
    }
  };

  const handleRowDoubleClick = (id: number, mName: string, mAddress: string, mDate: string, mType: string, mReceiptno: number) => {
    setIsEditMode(true);
    setCurrentId(id);
    setName(mName);
    setAddress(mAddress);
    setDate(mDate);
    setType(mType as 'ajeeva' | 'poshaka' | 'mrutha');
    setReceiptNo(mReceiptno);
    setUploadUrl('');
    setIsPopupOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !receiptno || !type || !address || !date) {
      toast.error('Please fill in all the required fields.');
      return;
    }
    if (!uploadUrl && newImage) {
      toast.error('Wait for image to upload completely.');
      return;
    }
    setIsSubmitting(true);
    try {
      const memberData = { Name: name, Address: address, Date: date, Type: type, ReceiptNo: Number(receiptno) };
      if (isEditMode && currentId !== null) {
        if (!uploadUrl) {
          await updateMembership.mutateAsync({ id: currentId, ...memberData });
        } else {
          await updateMembershipwithPhoto.mutateAsync({ id: currentId, ...memberData, ImagePath: uploadUrl });
        }
        toast.success('Member Updated Successfully');
      } else {
        await addMember.mutateAsync({ name, address, date, type, photo: uploadUrl || '', receiptno: Number(receiptno) });
        toast.success('Member Added Successfully');
      }
      handlePopupClose();
      void refetch();
    } catch (error) {
      toast.error('Failed to save member.');
      console.error(error);
    }
    setIsSubmitting(false);
  };

  const filteredMembers = members?.filter((member) => {
    const matchesName = member.name?.toLowerCase().includes(nameSearch.toLowerCase());
    const matchesReceiptNo = (member.receiptno?.toString() || '').includes(receiptNoSearch);
    const matchesType = typeFilter ? member.type === typeFilter : true;
    return matchesName && matchesReceiptNo && matchesType;
  }) ?? [];

  return (
    <div className="p-2 space-y-6 animate-in fade-in zoom-in-95 duration-300 w-full text-white">
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-black/20 p-4 rounded-xl border border-white/5">
        <Button onClick={handleAddEventClick} className="w-full sm:w-auto bg-linear-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-black font-bold border-0 shadow-lg whitespace-nowrap">
          ಸದಸ್ಯರನ್ನು ಸೇರಿಸಿ (Add)
        </Button>
        <div className="flex flex-wrap gap-3 w-full sm:w-auto">
          <Input placeholder="ಹೆಸರನ್ನು ಹುಡುಕಿ (Name)" value={nameSearch} onChange={(e) => setNameSearch(e.target.value)} className="w-full sm:w-48 bg-black/40 border-white/10" />
          <Input placeholder="ರಶೀದಿ (Receipt No)" value={receiptNoSearch} onChange={(e) => setReceiptNoSearch(e.target.value)} className="w-full sm:w-48 bg-black/40 border-white/10" />
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="w-full sm:w-40 bg-black/40 border-white/10 rounded-md p-2 text-sm text-white focus:outline-hidden focus:ring-2 focus:ring-orange-500/50">
            <option value="">ಎಲ್ಲಾ ಪ್ರಕಾರ (All)</option>
            <option value="ajeeva">ಅಜೀವ (Ajeeva)</option>
            <option value="poshaka">ಪೋಷಕ (Poshaka)</option>
            <option value="mrutha">ಮೃತ (Mrutha)</option>
          </select>
        </div>
      </div>

      <p className="text-sm text-gray-400">Total Records : <span className="font-bold text-orange-400">{filteredMembers.length}</span></p>

      <div className="rounded-xl border border-white/10 bg-black/20 backdrop-blur-xs overflow-hidden">
        {membersLoading ? (
          <div className="p-8 text-center text-gray-400">ಲೋಡ್ ಆಗುತ್ತಿದೆ... (Loading)</div>
        ) : membersError ? (
          <div className="p-8 text-center text-red-400">Error loading members.</div>
        ) : (
          <Table>
            <TableHeader className="bg-black/40">
              <TableRow className="border-b-white/10 hover:bg-transparent">
                <TableHead className="text-gray-300 text-center">ಫೋಟೋ</TableHead>
                <TableHead className="text-gray-300">ಹೆಸರು (Name)</TableHead>
                <TableHead className="text-gray-300">ವಿಳಾಸ (Address)</TableHead>
                <TableHead className="text-gray-300">ದಿನಾಂಕ (Date)</TableHead>
                <TableHead className="text-gray-300">ಪ್ರಕಾರ (Type)</TableHead>
                <TableHead className="text-gray-300 text-center">ರಶೀದಿ ಸಂ. (Receipt)</TableHead>
                <TableHead className="text-gray-300 text-center">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMembers.map((member) => (
                <TableRow key={member.id} className="border-b border-white/5 hover:bg-white/5 cursor-pointer transition-colors" onDoubleClick={() => handleRowDoubleClick(member.id, member.name, member.address, member.date, member.type, member.receiptno)}>
                  <TableCell className="p-3 text-center">
                    <div className="w-16 h-16 mx-auto overflow-hidden rounded-md border border-white/10 bg-black/50">
                      <Image src={member.photo} alt={member.name} width={64} height={64} className="object-cover w-full h-full" />
                    </div>
                  </TableCell>
                  <TableCell className="font-medium text-white">{member.name}</TableCell>
                  <TableCell className="text-gray-400 min-w-[200px] max-w-sm whitespace-normal wrap-break-word leading-relaxed">{member.address}</TableCell>
                  <TableCell className="text-gray-400 whitespace-nowrap">{member.date}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${member.type === 'ajeeva' ? 'bg-green-500/10 text-green-400 border-green-500/20' : member.type === 'poshaka' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                      {member.type === 'ajeeva' ? 'ಅಜೀವ' : member.type === 'poshaka' ? 'ಪೋಷಕ' : 'ಮೃತ'}
                    </span>
                  </TableCell>
                  <TableCell className="text-center font-mono text-gray-300">{member.receiptno}</TableCell>
                  <TableCell className="text-center">
                    <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); handleDeleteClick(member.id); }} className="text-red-400 hover:text-red-500 hover:bg-red-500/10">
                      <MdDelete className="h-5 w-5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filteredMembers.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center p-8 text-gray-500">No members found</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </div>

      <Dialog open={isPopupOpen} onOpenChange={setIsPopupOpen}>
        <DialogContent className="bg-zinc-900 border border-zinc-800 text-white sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-orange-400">{isEditMode ? 'ಸದಸ್ಯರನ್ನು ಬದಲಿಸಿ' : 'ಸದಸ್ಯರನ್ನು ಸೇರಿಸಿ'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Input placeholder="ಹೆಸರು (Name)" value={name} onChange={(e) => setName(e.target.value)} className="bg-black/50 border-white/10 text-white focus:border-orange-500/50" />
              <Input placeholder="ವಿಳಾಸ (Address)" value={address} onChange={(e) => setAddress(e.target.value)} className="bg-black/50 border-white/10 text-white focus:border-orange-500/50" />
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="bg-black/50 border-white/10 text-white focus:border-orange-500/50" />
              <select value={type} onChange={(e) => setType(e.target.value as 'ajeeva' | 'poshaka' | 'mrutha')} className="w-full bg-black/50 border border-white/10 rounded-md p-2 text-sm text-white focus:outline-hidden focus:border-orange-500/50">
                <option value="ajeeva">ಅಜೀವ</option>
                <option value="poshaka">ಪೋಷಕ</option>
                <option value="mrutha">ಮೃತ</option>
              </select>
              <Input type="number" placeholder="ರಶೀದಿ ಸಂಖ್ಯೆ (Receipt No)" value={receiptno} onChange={(e) => setReceiptNo(e.target.value ? parseInt(e.target.value) : '')} className="bg-black/50 border-white/10 text-white focus:border-orange-500/50" />
              <div className="pt-2">
                <UploadComponent onUploadComplete={handleUploadComplete} resetUpload={() => setUploadUrl('')} />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" disabled={isSubmitting} className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold">
                {isSubmitting ? 'ಸಮರ್ಪಿಸುತ್ತಿದೆ...' : 'ಸಮರ್ಪಿಸಿ (Submit)'}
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
            <p className="text-gray-400">This action cannot be undone. This will permanently delete the member from the database.</p>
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

export default Memberships;
