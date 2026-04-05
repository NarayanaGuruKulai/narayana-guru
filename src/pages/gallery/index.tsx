import { api } from '~/utils/api';
import Image from 'next/image';

const Gallery = () => {
  const { data: images, isLoading, error } = api.gallery.getAllGallery.useQuery();

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto min-h-screen animate-in fade-in zoom-in-95 duration-500">
      <div className="text-center mb-10 space-y-2">
        <h1 className="text-3xl md:text-5xl font-bold bg-linear-to-r from-orange-400 to-yellow-500 bg-clip-text text-transparent">
          ಗ್ಯಾಲರಿ (Gallery)
        </h1>
        <p className="text-gray-400">ನಮ್ಮ ಸಮುದಾಯದ ಕಾರ್ಯಕ್ರಮಗಳ ತುಣುಕುಗಳು</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <div className="text-orange-400 animate-pulse text-xl">ಲೋಡ್ ಆಗುತ್ತಿದೆ (Loading)...</div>
        </div>
      ) : error ? (
        <div className="p-8 text-center text-red-400 bg-red-500/10 rounded-xl border border-red-500/20 max-w-2xl mx-auto">
          Error loading images: {error?.message}
        </div>
      ) : !images || images.length === 0 ? (
        <div className="p-10 text-center text-gray-400 bg-white/5 rounded-xl border border-white/10 max-w-2xl mx-auto">
          No images available yet.
        </div>
      ) : (
        <main className="w-full">
          <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4 space-y-4">
            {images.map((image) => (
              <div 
                key={image.id} 
                className="break-inside-avoid rounded-xl overflow-hidden shadow-lg border border-white/10 bg-black/40 group relative cursor-pointer"
              >
                <div className="relative w-full overflow-hidden">
                  <Image
                    src={image.imagePath}
                    alt="Gallery item"
                    width={400}
                    height={400}
                    style={{ width: "100%", height: "auto" }}
                    placeholder="blur"
                    blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mO88uNXPQAIhAMqQ1f8LwAAAABJRU5ErkJggg=="
                    className="transition-transform duration-700 ease-in-out group-hover:scale-110 object-cover"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                    <span className="text-white text-xs font-medium tracking-wide drop-shadow-md">
                      {new Date(image.uploadDate).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </main>
      )}
    </div>
  );
};

export default Gallery;
