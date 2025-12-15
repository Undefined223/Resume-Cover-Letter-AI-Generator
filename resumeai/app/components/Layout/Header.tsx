'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Menu, Search } from 'lucide-react';
import { useLanguage } from '@/app/contexts/LanguageContext';

export default function Header() {
    const { t } = useLanguage();

    return (
        <header className="fixed top-0 left-0 w-full z-20 bg-white/95 backdrop-blur-sm shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
                {/* Logo/Brand */}
                <Link href="/" className="flex items-center space-x-2">
                    {/* Note: Next.js Image component for performance */}
                    <Image
                        src="/assets/images/jobify-logo.png" // Path in the 'public' folder
                        alt="Jobify Logo"
                        width={32}
                        height={32}
                        className="h-8 w-auto"
                        priority
                    />
                    <div>
                        <span className="text-xl font-bold text-gray-800 tracking-tight">{t('header.brand')}</span>
                        <p className="text-xs text-blue-600 tracking-widest uppercase mt-[-4px]">
                            {t('header.tagline')}
                        </p>
                    </div>
                </Link>

                {/* Navigation / Icons */}
                <div className="flex items-center space-x-4">
                    <button aria-label="Search" className="text-gray-600 hover:text-blue-600 transition">
                        <Search className="w-5 h-5" />
                    </button>
                    <button aria-label="Menu" className="text-gray-600 hover:text-blue-600 transition">
                        <Menu className="w-6 h-6" />
                    </button>
                </div>
            </div>
        </header>
    );
}