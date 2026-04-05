import React, { useState } from 'react';
import UploadComponent from '../UploadComponent';
import { api } from '~/utils/api';
import Image from 'next/image';
import { toast } from 'sonner';
import { MdDelete } from 'react-icons/md';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/components/ui/table";
import { Button } from "~/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "~/components/ui/dialog";
import { ScrollArea } from "~/components/ui/scroll-area";

const Gallery: React.FC = () => {
  const addImage = api.gallery.addImage.useMutation();
  const deleteImage = api.gallery.deleteImage.useMutation();
  const [limit, setLimit] = useState(10);
  const { data: gallery, isLoading: galleryLoading, isError: galleryError, refetch } = api.gallery.getAllGalleryList.useQuery({ limit });
  
  const [isDeletePopupOpen, setIsDeletePopupOpen] = useState(false);
  const [selectedImageId, setSelectedImageId] = useState<number | null>(null);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [uploadUrl, setUploadUrl] = useState<string>('');
  const [uploadDate] = useState<string>(new Date().toISOString().split('T')[0] ?? '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleUploadComplete = (url: string | undefined) => {
    if (url) {
      setUploadUrl(url);
      toast.success('Image uploaded to server');
    } else {
      toast.error('Failed to upload image. Please try again.');
    }
  };

  const handleShowMore = () => {
    setLimit((prev) => prev + 10);
  };

  const handleAddImageClick = () => {
    setIsPopupOpen(true);
  };

  const handlePopupClose = () => {
    setIsPopupOpen(false);
    setUploadUrl('');
  };

  const handleDeleteClick = (id: number) => {
    setSelectedImageId(id);
    setIsDeletePopupOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedImageId) return;
    try {
      await deleteImage.mutateAsync({ id: selectedImageId });
      toast.success('Image deleted successfully');
      setSelectedImageId(null);
      setIsDeletePopupOpen(false);
      void refetch();
    } catch {
      toast.error('Failed to delete the Image');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadUrl) {
      toast.error('Please upload an image.');
      return;
    }
    setIsSubmitting(true);
    try {
      await addImage.mutateAsync({
        imagePath: uploadUrl,
        uploadDate,
      });
      handlePopupClose();
      void refetch();
      toast.success('Image Added to Gallery');
    } catch (error) {
      toast.error('Error adding image to gallery');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-2 space-y-6 animate-in fade-in zoom-in-95 duration-300 w-full text-white">
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-black/20 p-4 rounded-xl border border-white/5">
        <div className="flex gap-3">
          <Button onClick={handleAddImageClick} className="bg-linear-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-black font-bold border-0 shadow-lg">
            ಗ್ಯಾಲರಿ ಸೇರಿಸಿ (Add Image)
          </Button>
          <Button variant="outline" onClick={handleShowMore} className="border-white/10 hover:bg-white/5 text-white">
            ಹೆಚ್ಚು ತೋರಿಸು (Show More)
          </Button>
        </div>
        <div className="text-sm text-gray-400">
           Gallery Items: <span className="text-orange-400 font-bold">{gallery?.length ?? 0}</span>
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-black/20 backdrop-blur-xs overflow-hidden">
        <ScrollArea className="h-[600px] w-full">
          <Table>
            <TableHeader className="bg-black/40 sticky top-0 z-10">
              <TableRow className="border-b-white/10 hover:bg-transparent">
                <TableHead className="text-gray-300 text-center w-40">ಫೋಟೋ (Photo)</TableHead>
                <TableHead className="text-gray-300">ದಿನಾಂಕ (Date)</TableHead>
                <TableHead className="text-gray-300 text-center w-24">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {galleryLoading ? (
                <TableRow><TableCell colSpan={3} className="text-center p-8 text-gray-500">Loading...</TableCell></TableRow>
              ) : galleryError ? (
                <TableRow><TableCell colSpan={3} className="text-center p-8 text-red-500">Error loading gallery.</TableCell></TableRow>
              ) : gallery?.map((item) => (
                <TableRow key={item.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <TableCell className="p-4 flex justify-center">
                    <div className="relative h-32 w-32 rounded-lg overflow-hidden border border-white/10 shadow-xl group">
                      <Image src={item.imagePath} alt="Gallery item" fill className="object-cover transition-transform duration-500 group-hover:scale-110" />
                    </div>
                  </TableCell>
                  <TableCell className="text-gray-400 font-mono text-sm">
                    {new Date(item.uploadDate).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                  </TableCell>
                  <TableCell className="text-center">
                    <Button variant="ghost" size="icon" onClick={() => handleDeleteClick(item.id)} className="text-red-400 hover:text-red-500 hover:bg-red-500/10">
                      <MdDelete className="h-5 w-5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {gallery?.length === 0 && (
                <TableRow><TableCell colSpan={3} className="text-center p-8 text-gray-500">No images found</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </div>

      <Dialog open={isPopupOpen} onOpenChange={setIsPopupOpen}>
        <DialogContent className="bg-zinc-900 border border-zinc-800 text-white sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-orange-400">ಗ್ಯಾಲರಿ ಸೇರಿಸಿ</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-6 mt-4">
            <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-white/10 rounded-xl bg-black/40">
              <UploadComponent onUploadComplete={handleUploadComplete} resetUpload={() => setUploadUrl('')} />
              {uploadUrl && (
                <div className="mt-4 relative h-24 w-24 rounded-lg overflow-hidden border border-orange-500/50">
                  <Image src={uploadUrl} alt="Preview" fill className="object-cover" />
                </div>
              )}
            </div>
            <DialogFooter>
              <Button type="submit" disabled={isSubmitting} className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold h-12">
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
            <p className="text-gray-400">This action cannot be undone. This will permanently delete the image from the gallery.</p>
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

export default Gallery;
