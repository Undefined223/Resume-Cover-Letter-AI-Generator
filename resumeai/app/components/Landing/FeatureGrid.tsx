'use client';

import { Lightbulb, FileText, CloudDownload } from 'lucide-react';
import { useLanguage } from '@/app/contexts/LanguageContext';

const featureKeys = [
    { icon: Lightbulb, titleKey: 'features.feature_1.title', descKey: 'features.feature_1.description' },
    { icon: FileText, titleKey: 'features.feature_2.title', descKey: 'features.feature_2.description' },
    { icon: CloudDownload, titleKey: 'features.feature_3.title', descKey: 'features.feature_3.description' },
];

export default function FeatureGrid() {
    const { t } = useLanguage();

    return (
        <section className="py-16 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {featureKeys.map((feature, index) => (
                        <div
                            key={index}
                            className="p-8 bg-white rounded-xl shadow-xl hover:shadow-2xl transition duration-300 border border-gray-100 flex flex-col items-start space-y-4"
                        >
                            <div className="p-4 border-2 border-blue-200 rounded-full text-blue-600 bg-blue-50">
                                <feature.icon className="w-8 h-8" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900">{t(feature.titleKey)}</h3>
                            <p className="text-gray-500">{t(feature.descKey)}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}