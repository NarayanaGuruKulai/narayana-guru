import React from 'react';
import { api } from '~/utils/api';
import Image from 'next/image';
import { Card, CardContent } from '~/components/ui/card';

interface CardProps {
  name: string;
  post: string;
  photo: string;
}

interface CommitteeMember {
  id: number;
  Name: string;
  photo: string;
}

const CommitteeCard = ({ name, post, photo }: CardProps) => {
  return (
    <Card className="group relative overflow-hidden border-orange-500/20 bg-black/60 backdrop-blur-md shadow-2xl transition-all duration-500 hover:border-orange-500/50 hover:shadow-orange-500/20 w-[280px]">
      <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/40 to-transparent z-10" />
      <div className="relative h-72 w-full overflow-hidden">
        <Image 
          src={photo}  
          alt={name} 
          fill
          className="object-cover transition-transform duration-700 ease-in-out group-hover:scale-110" 
        />
      </div>
      <CardContent className="absolute bottom-0 left-0 w-full z-20 p-6 text-center space-y-1 transform transition-transform duration-300">
        <h3 className="text-xl font-bold text-white drop-shadow-lg leading-tight">{name}</h3>
        <p className="text-orange-400 font-medium text-sm tracking-wide uppercase drop-shadow-md">{post}</p> 
      </CardContent>
    </Card>
  );
};

const Committee = () => {
  const { data: committeeCore, isLoading: isCoreLoading, error: coreError } = api.committee.getAllCommitteeCore.useQuery();
  const { data: committeeMembers, isLoading: isMembersLoading, error: membersError } = api.committee.getAllCommitteeMembers.useQuery<CommitteeMember[]>();

  const safeCommitteeCore = committeeCore ?? [];
  const safeCommitteeMembers = committeeMembers ?? [];

  return (
    <div className="p-4 md:p-8 min-h-screen animate-in fade-in zoom-in-95 duration-500">
      
      {/* Core Committee Section */}
      <section className="max-w-6xl mx-auto mb-20">
        <div className="text-center mb-12 space-y-3">
          <h2 className="text-4xl md:text-5xl font-bold bg-linear-to-r from-orange-400 to-yellow-500 bg-clip-text text-transparent inline-block">
            ಆಡಳಿತ ಸಮಿತಿ (Executive Committee)
          </h2>
        </div>

        {isCoreLoading ? (
          <div className="flex justify-center p-10"><div className="text-orange-400 animate-pulse text-lg">ಲೋಡ್ ಆಗುತ್ತಿದೆ...</div></div>
        ) : coreError ? (
          <div className="text-center text-red-500 bg-red-500/10 p-4 border border-red-500/20 rounded-lg">Error loading core committee members: {coreError?.message}</div>
        ) : (
          <div className="flex flex-wrap justify-center gap-8">
            {safeCommitteeCore.map((member) => (
              <CommitteeCard 
                key={member.id}
                name={member.Name}
                post={member.Post}
                photo={member.photo} 
              />
            ))}
          </div>
        )}
      </section>

      {/* Committee Members Section */}
      <section className="max-w-7xl mx-auto border-t border-white/10 pt-16 mt-16 mb-20">
        <div className="text-center mb-12 space-y-3">
          <h2 className="text-3xl md:text-4xl font-bold text-white tracking-wide">
            ಸಮಿತಿ ಸದಸ್ಯರು <span className="text-gray-500 text-2xl">(General Members)</span>
          </h2>
        </div>

        {isMembersLoading ? (
          <div className="flex justify-center p-10"><div className="text-orange-400 animate-pulse text-lg">ಲೋಡ್ ಆಗುತ್ತಿದೆ...</div></div>
        ) : membersError ? (
          <div className="text-center text-red-500 bg-red-500/10 p-4 border border-red-500/20 rounded-lg">Error loading committee members: {membersError?.message}</div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-6 md:gap-8 justify-items-center">
            {safeCommitteeMembers.map((member) => (
              <div key={member.id} className="group flex flex-col items-center justify-center p-4 rounded-xl hover:bg-white/5 transition-all duration-300 w-full max-w-[180px]">
                <div className="relative w-28 h-28 md:w-32 md:h-32 mb-4">
                  <Image
                    src={member.photo}
                    alt={member.Name}
                    fill
                    className="object-cover rounded-full border-2 border-white/10 shadow-lg group-hover:border-orange-500/50 transition-colors duration-300"
                  />
                </div>
                <h4 className="text-white text-center font-medium leading-snug group-hover:text-orange-400 transition-colors">
                  {member.Name}
                </h4>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Committee;
