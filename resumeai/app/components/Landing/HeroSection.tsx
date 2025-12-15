"use client";

import Image from 'next/image';
import { useLanguage } from '@/app/contexts/LanguageContext';

export default function HeroSection() {
    const { t } = useLanguage();

    return (
        <section className="pt-24 lg:pt-32 pb-16 bg-gradient-to-b from-white to-blue-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center justify-between">
                {/* Left Side: Text and CTAs */}
                <div className="lg:w-1/2 mb-12 lg:mb-0 lg:pr-12">
                    <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight">
                        {t('hero.heading_1')} <span className="text-blue-600 block">{t('hero.heading_2')}</span>
                    </h1>
                    <p className="mt-4 text-xl md:text-2xl text-gray-600">
                        {t('hero.subtitle')}
                    </p>

                    <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 mt-8">
                        <a
                            href="/resume/generate"
                            className="px-8 py-3 text-lg font-semibold text-white bg-blue-600 rounded-lg shadow-xl shadow-blue-500/50 hover:bg-blue-700 transition duration-300 text-center"
                        >
                            {t('hero.cta_resume')}
                        </a>
                        <a
                            href="/cover-letter/create"
                            className="px-8 py-3 text-lg font-medium text-blue-600 bg-white border border-blue-600 rounded-lg hover:bg-blue-50 transition duration-300 text-center"
                        >
                            {t('hero.cta_cover_letter')}
                        </a>
                    </div>
                </div>

                {/* Right Side: Illustration */}
                <div className="lg:w-1/2 flex justify-center">
                    <Image
                        src="/assets/images/hero-image1.png" // Placeholder for your illustration
                        alt="Hand holding phone with AI-generated resume"
                        width={500}
                        height={500}
                        className="w-full max-w-sm lg:max-w-md h-auto object-contain"
                        priority
                    />
                </div>
            </div>
        </section>
    );
}