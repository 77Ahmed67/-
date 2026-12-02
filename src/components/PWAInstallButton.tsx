import React, { useState } from 'react';
import { Download, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) return;
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-amber-300 bg-[#1B2840] hover:bg-[#233352] border border-amber-400/35 rounded-xl transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
      >
        {isInstallable ? (
          <Download className="w-4 h-4 text-amber-400" />
        ) : (
          <Smartphone className="w-4 h-4 text-amber-400" />
        )}
        <span>تثبيت على الموبايل</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#131D31] p-6 space-y-4 text-right"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-xl font-bold text-slate-50">
              {isIOS
                ? 'تثبيت اللعبة على آيفون / آيباد'
                : 'تثبيت اللعبة على الموبايل'}
            </h3>
            {isIOS ? (
              <ol className="space-y-2 text-sm text-slate-300 leading-relaxed list-decimal list-inside">
                <li>اضغط على زر المشاركة (Share) في شريط Safari بالأسفل.</li>
                <li>مرّر للأسفل واختر «إضافة إلى الشاشة الرئيسية» (Add to Home Screen).</li>
                <li>اضغط «إضافة» لتعمل اللعبة كتطبيق بدون إنترنت.</li>
              </ol>
            ) : (
              <ol className="space-y-2 text-sm text-slate-300 leading-relaxed list-decimal list-inside">
                <li>افتح رابط اللعبة مباشرة في متصفح Google Chrome على موبايلك (وليس داخل نافذة المعاينة).</li>
                <li>اضغط على قائمة المتصفح (الثلاث نقاط ⋮) بالأعلى.</li>
                <li>اختر «تثبيت التطبيق» (Install app) أو «إضافة إلى الشاشة الرئيسية».</li>
              </ol>
            )}
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-bold transition-colors cursor-pointer"
            >
              فهمت
            </button>
          </div>
        </div>
      )}
    </>
  );
};
