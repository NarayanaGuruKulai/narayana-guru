import React, { useState } from 'react';
import { api } from '~/utils/api';
import { toast } from 'sonner';
import UploadComponent from '../UploadComponent';
import Image from 'next/image';
import { MdDelete } from 'react-icons/md';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/components/ui/table";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "~/components/ui/dialog";
import { ScrollArea } from "~/components/ui/scroll-area";

interface CommitteeMember {
  id: number;
  Name: string;
  photo: string;
}

const CommitteeMembers: React.FC = () => {
  const addCommitteeMember = api.committee.addCommitteeMember.useMutation();
  const updateCommitteeMember = api.committee.updateCommittee.useMutation();
  const updateCommitteeMemberWithPhoto = api.committee.updateCommitteeWithPhoto.useMutation();
  const { data: committeeMembers, isLoading, isError, refetch } = api.committee.getAllCommitteeMembers.useQuery<CommitteeMember[]>();
  
  const [currentId, setCurrentId] = useState<number | null>(null);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [name, setName] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const deleteMembers = api.committee.deleteMember.useMutation();
  const [uploadUrl, setUploadUrl] = useState<string>('');
  const [isDeletePopupOpen, setIsDeletePopupOpen] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState<number | null>(null);

  const handleUploadComplete = (url: string) => {
    setUploadUrl(url);
    toast.success("Member photo uploaded");
  };
  
  const handleRowDoubleClick = (id: number, mName: string) => {
    setIsPopupOpen(true);
    setIsEditMode(true);
    setName(mName);
    setCurrentId(id);
  };

  const handleAddClick = () => {
    setIsPopupOpen(true);
    setIsEditMode(false);
    setName('');
    setCurrentId(null);
    setUploadUrl('');
  };

  const handlePopupClose = () => {
    setIsPopupOpen(false);
    setName('');
    setIsEditMode(false);
    setCurrentId(null);
    setUploadUrl('');
  };

  const handleDeleteClick = (id: number) => {
    setSelectedMemberId(id);
    setIsDeletePopupOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedMemberId) return;
    try {
      await deleteMembers.mutateAsync({ id: selectedMemberId });
      toast.success('Member deleted successfully');
      setSelectedMemberId(null);
      setIsDeletePopupOpen(false);
      void refetch();
    } catch {
      toast.error('Failed to delete member');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      toast.error('Please enter a name.');
      return;
    }
    setIsSubmitting(true);
    try {
      if (isEditMode && currentId !== null) {
        if (!uploadUrl) {
          await updateCommitteeMember.mutateAsync({ id: currentId, Name: name });
        } else {
          await updateCommitteeMemberWithPhoto.mutateAsync({ id: currentId, Name: name, Post: '' }); // Post is empty for general members
        }
        toast.success('Member updated');
      } else {
        await addCommitteeMember.mutateAsync({ Name: name, imagePath: uploadUrl ?? undefined });
        toast.success('Member added');
      }
      handlePopupClose();
      void refetch();
    } catch {
      toast.error('Error saving member');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-1 space-y-4 animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="flex items-center justify-between bg-black/20 p-4 rounded-xl border border-white/5">
        <h3 className="text-lg font-bold text-yellow-400">ಸಮಿತಿ ಸದಸ್ಯರು (General Committee)</h3>
        <Button onClick={handleAddClick} size="sm" className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold">
          ಸೇರಿಸಿ (Add)
        </Button>
      </div>

      <div className="rounded-xl border border-white/10 bg-black/20 backdrop-blur-xs overflow-hidden">
        <ScrollArea className="h-[500px]">
          <Table>
            <TableHeader className="bg-black/40 sticky top-0 z-10">
              <TableRow className="border-b-white/10 hover:bg-transparent">
                <TableHead className="text-gray-300 text-center w-24">ಫೋಟೋ</TableHead>
                <TableHead className="text-gray-300">ಹೆಸರು (Name)</TableHead>
                <TableHead className="text-gray-300 text-center w-16">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={3} className="text-center p-8 text-gray-500">Loading...</TableCell></TableRow>
              ) : committeeMembers?.map((item) => (
                <TableRow key={item.id} className="border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer" onDoubleClick={() => handleRowDoubleClick(item.id, item.Name)}>
                  <TableCell className="p-3">
                    <div className="w-16 h-16 mx-auto overflow-hidden rounded-full border border-white/10 shadow-lg group">
                      <Image src={item.photo} alt={item.Name} width={64} height={64} className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-110" />
                    </div>
                  </TableCell>
                  <TableCell className="text-white font-medium text-xs sm:text-sm">{item.Name}</TableCell>
                  <TableCell className="text-center">
                    <Button variant="ghost" size="icon" onClick={() => handleDeleteClick(item.id)} className="text-red-400 hover:text-red-500 hover:bg-red-500/10">
                      <MdDelete className="h-5 w-5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {committeeMembers?.length === 0 && (
                <TableRow><TableCell colSpan={3} className="text-center p-8 text-gray-500">No members found</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </div>

      <Dialog open={isPopupOpen} onOpenChange={setIsPopupOpen}>
        <DialogContent className="bg-zinc-900 border border-zinc-800 text-white sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-yellow-400">{isEditMode ? 'ಸದಸ್ಯರನ್ನು ಬದಲಿಸಿ' : 'ಸದಸ್ಯರನ್ನು ಸೇರಿಸಿ'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div className="space-y-4">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">ಹೆಸರು (Name)</label>
                <Input placeholder="Name of the member" value={name} onChange={(e) => setName(e.target.value)} className="bg-black/50 border-white/10 text-white focus:ring-yellow-500/50" required />
              </div>
              <div className="pt-2">
                <UploadComponent onUploadComplete={handleUploadComplete} resetUpload={() => setUploadUrl('')} />
              </div>
            </div>
            <DialogFooter className="pt-4">
              <Button type="submit" disabled={isSubmitting} className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold">
                {isSubmitting ? "ಉಳಿಸಲಾಗುತ್ತಿದೆ..." : (isEditMode ? "ಅಪ್‌ಡೇಟ್ (Update)" : "ಸಮರ್ಪಿಸಿ (Submit)")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeletePopupOpen} onOpenChange={setIsDeletePopupOpen}>
        <DialogContent className="bg-zinc-900 border border-zinc-800 text-white sm:max-w-[350px]">
          <DialogHeader><DialogTitle>Confirm Delete</DialogTitle></DialogHeader>
          <p className="text-sm text-gray-400 py-4">Are you sure you want to remove this general committee member?</p>
          <DialogFooter className="flex gap-2">
            <Button variant="ghost" onClick={() => setIsDeletePopupOpen(false)} className="flex-1 border border-white/10">No</Button>
            <Button variant="destructive" onClick={handleDeleteConfirm} className="flex-1">Yes, Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CommitteeMembers;
