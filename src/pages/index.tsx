import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { api } from '~/utils/api';
import { Card, CardContent } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { CalendarIcon, MapPinIcon, PhoneCallIcon } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  const { data: bhajanes } = api.bhajane.getAllBhajane.useQuery({ limit: 100 });
  const [upcomingBhajanes, setUpcomingBhajanes] = useState<{ name: string; date: string }[]>([]);
  const [nextDate, setNextDate] = useState<string | null>(null);

  useEffect(() => {
    if (bhajanes) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const futureBhajanes = bhajanes?.filter((bhajane) => new Date(bhajane.date) >= today);

      if (futureBhajanes.length) {
        const sorted = futureBhajanes.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        const nearestDate = sorted[0]?.date;
        
        if (nearestDate) {
          const filteredBhajanes = sorted.filter((b) => b.date === nearestDate);
          setUpcomingBhajanes(filteredBhajanes);
          setNextDate(nearestDate);
        }
      }
    }
  }, [bhajanes]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-white/5 bg-black">
        {/* Abstract Glow Background */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-orange-600/20 blur-[120px] rounded-full pointer-events-none" />
        
        <div className="container mx-auto px-4 py-20 lg:py-32 relative z-10 flex flex-col lg:flex-row items-center gap-12">
          <div className="w-full lg:w-1/2 flex justify-center lg:justify-end order-1 lg:order-2">
            <div className="relative w-full max-w-sm md:max-w-md aspect-square rounded-2xl overflow-hidden border-2 border-white/10 shadow-[0_0_50px_rgba(255,165,0,0.15)] transform transition-transform hover:scale-105 duration-700">
              <Image
                src="https://utfs.io/f/SVkywvr9y613GgFK6DotAgyMXxR0bflucYTpSUB8NDEs4mZ7"
                alt="Narayana Guru Ashrama"
                fill
                className="object-cover"
                priority
              />
            </div>
          </div>
          
          <div className="w-full lg:w-1/2 text-center lg:text-left order-2 lg:order-1 space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight tracking-tight">
                ಬ್ರಹ್ಮಶ್ರೀ ನಾರಾಯಣ ಗುರು
                <span className="block text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-yellow-500 mt-2">
                  ಸಮಾಜ ಸೇವಾ ಸಂಘ (ರಿ) ಕುಳಾಯಿ
                </span>
              </h1>
              <div className="inline-block px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-orange-400 font-medium text-sm md:text-base tracking-wide">
                🏆 ದಕ್ಷಿಣ ಕನ್ನಡ ಜಿಲ್ಲಾ ರಾಜ್ಯೋತ್ಸವ ಪ್ರಶಸ್ತಿ ಪುರಸ್ಕೃತ
              </div>
            </div>
            
            <p className="text-gray-300 text-lg leading-relaxed max-w-2xl mx-auto lg:mx-0">
              ಮಂಗಳೂರಿನ ಬಿಲ್ಲವರ ಯೂನಿಯನ್ (ರಿ) ನ ಅಧ್ಯಕ್ಷರಾದ ಶ್ರೀ ದಾಮೋದರ ಆರ್. ಸುವರ್ಣರವರ ಮಾರ್ಗದರ್ಶನದೊಂದಿಗೆ ದಿನಾಂಕ 11-11-1976ರ શુભ ದಿನದಲ್ಲಿ ಸ್ಥಾಪನೆಯಾಯಿತು. ನಮ್ಮ ಧ್ಯೇಯ ಸಂಘಟನೆಗೆ ಒತ್ತು ನೀಡುವುದು, ವಿದ್ಯೆಗೆ ಪ್ರೋತ್ಸಾಹ ನೀಡುವುದು ಮತ್ತು ಸಮಾಜದ ದುರ್ಬಲರಿಗೆ ಆರ್ಥಿಕ ಹಾಗೂ ನೈತಿಕ ಬೆಂಬಲ ಒದಗಿಸುವುದು.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
              <Link href="/committee">
                <Button className="w-full sm:w-auto h-12 px-8 text-lg bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl shadow-lg shadow-orange-500/25">
                  ಸಮಿತಿ ಪರಿಚಯ (Committee)
                </Button>
              </Link>
              <Link href="/gallery">
                <Button variant="outline" className="w-full sm:w-auto h-12 px-8 text-lg border-white/20 text-white hover:bg-white/10 rounded-xl">
                  ಗ್ಯಾಲರಿ ವೀಕ್ಷಿಸಿ (Gallery)
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Events & Map Section Grid */}
      <section className="container mx-auto px-4 py-20 border-b border-white/5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          
          {/* Upcoming Bhajane */}
          <Card className="bg-black/40 border-white/10 backdrop-blur-md overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/10 blur-[80px] rounded-full pointer-events-none" />
            <CardContent className="p-8 md:p-12 space-y-8 relative z-10">
              <div className="flex items-center gap-4 border-b border-white/10 pb-6">
                <div className="w-14 h-14 rounded-full bg-orange-500/20 flex items-center justify-center border border-orange-500/30">
                  <CalendarIcon className="w-7 h-7 text-orange-400" />
                </div>
                <div>
                  <h2 className="text-2xl md:text-3xl font-bold text-white">ಮುಂಬರುವ ಭಜನೆ</h2>
                  <p className="text-orange-400 font-medium">Next Upcoming Bhajane</p>
                </div>
              </div>

              <div className="flex flex-col md:flex-row gap-8 items-center">
                <div className="w-full md:w-2/5 relative aspect-square rounded-2xl overflow-hidden border border-white/10">
                   <Image
                    src="https://utfs.io/f/SVkywvr9y613CGO0eAFvbcPd3SwNR4eOXqAmU8KujiL0Qxs7"
                    alt="Bhajane Event"
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="w-full md:w-3/5 space-y-6">
                  {nextDate && (
                    <div className="inline-block px-4 py-2 bg-orange-500/10 border border-orange-500/20 rounded-lg text-orange-400 font-mono text-xl font-bold text-center w-full">
                      📅 {formatDate(nextDate)}
                    </div>
                  )}
                  
                  {upcomingBhajanes.length > 0 ? (
                    <ul className="space-y-3">
                      {upcomingBhajanes.map((bhajane, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <span className="text-orange-400 font-bold text-xl leading-none mt-0.5">•</span>
                          <span className="text-lg text-gray-200">{bhajane.name}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="text-center py-8 text-gray-500 bg-white/5 rounded-xl border border-white/5">
                      ಮುಂದಿನ ಭಜನೆಯ ವಿವರ ಲಭ್ಯವಿಲ್ಲ.<br/>(No upcoming events listed)
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Location & Contact Info */}
          <Card className="bg-black/40 border-white/10 backdrop-blur-md overflow-hidden relative">
            <CardContent className="p-0 h-full flex flex-col">
              <div className="h-64 relative w-full border-b border-white/10">
                <Image
                  src="https://utfs.io/f/SVkywvr9y613hg3wlpMqmHtjeyZlxgoQ81iIz34P7MRKXTfV"
                  alt="Location Map"
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black to-transparent opacity-80" />
                <div className="absolute bottom-6 left-6 right-6">
                  <h3 className="text-2xl font-bold text-white drop-shadow-md">ಸಂಪರ್ಕಿಸಿ (Contact Us)</h3>
                </div>
              </div>

              <div className="p-8 md:p-12 space-y-8 flex-1 flex flex-col justify-center">
                <div className="space-y-4">
                  <div className="flex items-start gap-4 group cursor-pointer" onClick={() => window.open('https://maps.app.goo.gl/vHgnEn9Vv67joYZ5A', '_blank')}>
                    <div className="mt-1 p-3 bg-white/5 rounded-full border border-white/10 group-hover:bg-orange-500/20 group-hover:border-orange-500/30 transition-colors">
                      <MapPinIcon className="w-6 h-6 text-orange-400" />
                    </div>
                    <div>
                      <p className="text-white font-bold text-lg mb-1">ವಿಳಾಸ (Address)</p>
                      <p className="text-gray-400 group-hover:text-blue-300 transition-colors">
                        XR75+829, New Mangalore, Honne Katte, Kulai,<br/>
                        Mangaluru, Karnataka 575019
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white/5 rounded-full border border-white/10">
                      <PhoneCallIcon className="w-6 h-6 text-orange-400" />
                    </div>
                    <div>
                      <p className="text-white font-bold text-lg mb-1">ದೂರವಾಣಿ (Phone)</p>
                      <p className="text-gray-400 text-xl font-mono">+91 9480689101</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
