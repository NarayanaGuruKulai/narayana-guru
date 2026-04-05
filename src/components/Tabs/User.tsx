import { type User } from '@prisma/client';
import React, { useState, useEffect } from 'react';
import { api } from '~/utils/api';
import { toast } from 'sonner';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/components/ui/table";
import { Button } from "~/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "~/components/ui/dialog";
import { ScrollArea } from "~/components/ui/scroll-area";

const UserComponent = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [newRole, setNewRole] = useState<'admin' | 'user'>('user');
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  const { data: usersData, refetch, isLoading } = api.user.getAllUsers.useQuery();
  const changeRoleMutation = api.user.changeUserRole.useMutation({
    onSuccess: async () => {
      toast.success('User role updated successfully');
      setIsPopupOpen(false);
      await refetch();
    },
    onError: () => {
      toast.error('Failed to update role');
    }
  });

  useEffect(() => {
    if (usersData) {
      setUsers(usersData);
    }
  }, [usersData]);

  const handleChangeRole = async () => {
    if (selectedUserId) {
      try {
        await changeRoleMutation.mutateAsync({ userId: selectedUserId, role: newRole });
      } catch (error) {
        console.error('Error changing role:', error);
      }
    }
  };

  return (
    <div className="p-2 space-y-6 animate-in fade-in zoom-in-95 duration-300 w-full text-white">
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-black/20 p-4 rounded-xl border border-white/5">
        <h3 className="text-xl font-bold text-orange-400">ಅಧಿಕಾರ ನಿರ್ವಹಣೆ (Access Management)</h3>
        <div className="text-sm text-gray-400">
           Total Users: <span className="text-orange-400 font-bold">{users.length}</span>
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-black/20 backdrop-blur-xs overflow-hidden">
        <ScrollArea className="h-[600px] w-full">
          <Table>
            <TableHeader className="bg-black/40 sticky top-0 z-10">
              <TableRow className="border-b-white/10 hover:bg-transparent">
                <TableHead className="text-gray-300">Email Address</TableHead>
                <TableHead className="text-gray-300 text-center">Current Role</TableHead>
                <TableHead className="text-gray-300 text-center w-40">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={3} className="text-center p-8 text-gray-500">Loading...</TableCell></TableRow>
              ) : users.map((user) => (
                <TableRow key={user.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <TableCell className="font-medium text-white">{user.email}</TableCell>
                  <TableCell className="text-center">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase border ${user.role === 'admin' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' : 'bg-blue-500/10 text-blue-400 border-blue-500/20'}`}>
                      {user.role}
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="border-white/10 hover:bg-white/10 text-white text-xs h-8"
                      onClick={() => {
                        setSelectedUserId(user.id);
                        setNewRole(user.role as 'admin' | 'user');
                        setIsPopupOpen(true);
                      }}
                    >
                      Change Role
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {users.length === 0 && !isLoading && (
                <TableRow><TableCell colSpan={3} className="text-center p-8 text-gray-500">No users found</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </div>

      <Dialog open={isPopupOpen} onOpenChange={setIsPopupOpen}>
        <DialogContent className="bg-zinc-900 border border-zinc-800 text-white sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-orange-400">Select New Role</DialogTitle>
          </DialogHeader>
          <div className="py-6 space-y-4">
            <p className="text-sm text-gray-400">Updating role for user: <span className="text-white font-mono break-all">{users.find(u => u.id === selectedUserId)?.email}</span></p>
            <div className="space-y-2">
              <label className="text-xs text-gray-400 mb-1 block">Permission Level</label>
              <select 
                className="w-full bg-black/50 border border-white/10 rounded-md p-2 text-sm text-white focus:outline-hidden focus:border-orange-500/50"
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as 'admin' | 'user')}
              >
                <option value="admin">Admin (Full Access)</option>
                <option value="user">User (Basic Access)</option>
              </select>
            </div>
          </div>
          <DialogFooter className="flex gap-2 sm:justify-end">
            <Button variant="ghost" onClick={() => setIsPopupOpen(false)} className="border border-white/10">Cancel</Button>
            <Button onClick={handleChangeRole} className="bg-orange-500 hover:bg-orange-600 text-white font-bold">
              Update Role
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default UserComponent;
