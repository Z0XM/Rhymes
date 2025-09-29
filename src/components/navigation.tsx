'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-50 bg-white/40 backdrop-blur-sm border-b border-purple-100/50">
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        <div className="flex justify-center items-center h-16">
          <Link 
            href="/" 
            className="text-2xl font-serif font-medium text-gray-800 hover:text-purple-600 transition-colors duration-300 cursor-pointer"
          >
            Rhymes by ZOXM
          </Link>
        </div>
      </div>
    </nav>
  );
}
