const Footer = () => {
  return (
    <footer className="bg-black/90 backdrop-blur-xl border-t border-white/5 text-gray-400 py-6 z-20">
      <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="text-sm font-medium">
          &copy; {new Date().getFullYear()} <span className="text-orange-400">BNGSSS Kulai</span>. All rights reserved.
        </div>
        <div className="text-xs text-gray-500 hover:text-white transition-colors duration-300">
          Website Developed & Managed by Shishir Girish Karkera
        </div>
      </div>
    </footer>
  );
};

export default Footer;
