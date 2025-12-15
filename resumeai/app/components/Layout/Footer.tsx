'use client';

import Link from 'next/link';
import { Linkedin, Twitter, Dribbble } from 'lucide-react';
import { useLanguage } from '@/app/contexts/LanguageContext';

export default function Footer() {
    const { t } = useLanguage();

    const navLinks = [
        { name: t('footer.about'), href: '/about' },
        { name: t('footer.pricing'), href: '/pricing' },
        { name: t('footer.faq'), href: '/faq' },
        { name: t('footer.contact'), href: '/contact' },
    ];

    return (
        <footer className="border-t border-gray-200 py-6 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center">
                {/* Footer Navigation */}
                <nav className="flex space-x-6 mb-4 sm:mb-0">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            className="text-gray-600 hover:text-blue-600 transition text-sm font-medium"
                        >
                            {link.name}
                        </Link>
                    ))}
                </nav>

                {/* Social Icons */}
                <div className="flex space-x-4">
                    <a href="#" aria-label="LinkedIn" className="text-gray-400 hover:text-blue-600">
                        <Linkedin className="w-5 h-5" />
                    </a>
                    <a href="#" aria-label="Twitter" className="text-gray-400 hover:text-blue-600">
                        <Twitter className="w-5 h-5" />
                    </a>
                    <a href="#" aria-label="Dribbble/Design" className="text-gray-400 hover:text-blue-600">
                        <Dribbble className="w-5 h-5" />
                    </a>
                </div>
            </div>
        </footer>
    );
}