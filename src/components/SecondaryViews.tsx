import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Trophy,
  RotateCcw,
  Check,
  BookOpen,
  ShieldCheck,
  UserX,
  Clock,
  Vote,
} from 'lucide-react';
import { Category, Player } from '../types/game';

interface CategoriesCatalogViewProps {
  categories: Category[];
  selectedCategoryIds: string[];
  randomCategory: boolean;
  onToggleCategory: (id: string) => void;
  onAddCustomCategory: (name: string, words: string[]) => void;
  onDeleteCustomCategory: (id: string) => void;
  onAddWordToCustomCategory: (categoryId: string, word: string) => void;
  onRemoveWordFromCustomCategory: (categoryId: string, word: string) => void;
  onBackToSetup: () => void;
}

export const CategoriesCatalogView: React.FC<CategoriesCatalogViewProps> = ({
  categories,
  selectedCategoryIds,
  randomCategory,
  onToggleCategory,
  onAddCustomCategory,
  onDeleteCustomCategory,
  onAddWordToCustomCategory,
  onRemoveWordFromCustomCategory,
  onBackToSetup,
}) => {
  const [newCatName, setNewCatName] = useState('');
  const [newCatWords, setNewCatWords] = useState('');
  const [wordDrafts, setWordDrafts] = useState<Record<string, string>>({});

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newCatName.trim();
    if (!name) return;
    const words = newCatWords
      .split(/[\n,،]+/)
      .map((w) => w.trim())
      .filter(Boolean);
    const uniqueWords = Array.from(new Set(words));
    if (uniqueWords.length === 0) return;

    onAddCustomCategory(name, uniqueWords);
    setNewCatName('');
    setNewCatWords('');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-50">
            مكتبة الفئات والكلمات
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            استعرض كل الفئات المتاحة أو أنشئ فئة خاصة بكلماتكم وقفشاتكم.
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToSetup}
          className="px-4 py-2.5 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors cursor-pointer"
        >
          العودة للإعداد
        </button>
      </div>

      {/* Create Custom Category Card */}
      <section className="rounded-2xl border border-amber-400/25 bg-[#131D31] p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-50">
            إنشاء فئة كلمات مخصصة
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            أضف اسم الفئة واكتب الكلمات مفصولة بفاصلة أو كل كلمة في سطر جديد.
          </p>
        </div>

        <form onSubmit={handleCreateCategory} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4">
            <input
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="اسم الفئة (مثلاً: شلة الجامعة)"
              maxLength={32}
              className="w-full bg-[#0B1220] border border-white/10 focus:border-amber-400 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
            />
          </div>
          <div className="md:col-span-6">
            <input
              type="text"
              value={newCatWords}
              onChange={(e) => setNewCatWords(e.target.value)}
              placeholder="الكلمات مفصولة بفاصلة (كافتيريا، مدرج ٣، دكتور محمود...)"
              className="w-full bg-[#0B1220] border border-white/10 focus:border-amber-400 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={!newCatName.trim() || !newCatWords.trim()}
              className="w-full h-full inline-flex items-center justify-center gap-1.5 px-4 py-3 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 disabled:text-slate-400 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>إنشاء</span>
            </button>
          </div>
        </form>
      </section>

      {/* All Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {categories.map((cat) => {
          const isSelected = !randomCategory && selectedCategoryIds.includes(cat.id);
          const draft = wordDrafts[cat.id] || '';
          return (
            <section
              key={cat.id}
              className="rounded-2xl border border-white/10 bg-[#131D31] p-5 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-50">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                      {cat.words.length} كلمة {cat.isCustom ? '· فئة مخصصة' : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleCategory(cat.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-[#1B2840] text-slate-300 hover:text-white border border-white/10'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                      <span>{isSelected ? 'مفعّلة' : 'تفعيل'}</span>
                    </button>

                    {cat.isCustom && (
                      <button
                        type="button"
                        onClick={() => onDeleteCustomCategory(cat.id)}
                        aria-label={`حذف فئة ${cat.name}`}
                        className="p-2 text-slate-400 hover:text-rose-400 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {cat.words.map((word) => (
                    <span
                      key={word}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#0B1220] border border-white/10 text-xs text-slate-200"
                    >
                      <span>{word}</span>
                      {cat.isCustom && cat.words.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onRemoveWordFromCustomCategory(cat.id, word)}
                          aria-label={`حذف ${word}`}
                          className="text-slate-500 hover:text-rose-400 cursor-pointer"
                        >
                          ×
                        </button>
                      )}
                    </span>
                  ))}
                </div>
              </div>

              {cat.isCustom && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const trimmed = draft.trim();
                    if (!trimmed) return;
                    onAddWordToCustomCategory(cat.id, trimmed);
                    setWordDrafts((prev) => ({ ...prev, [cat.id]: '' }));
                  }}
                  className="flex items-center gap-2 pt-3 border-t border-white/10"
                >
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) =>
                      setWordDrafts((prev) => ({ ...prev, [cat.id]: e.target.value }))
                    }
                    placeholder="أضف كلمة جديدة لهذه الفئة..."
                    className="flex-1 min-w-0 bg-[#0B1220] border border-white/10 focus:border-amber-400 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!draft.trim()}
                    className="px-3 py-2 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 disabled:text-slate-400 rounded-lg cursor-pointer"
                  >
                    إضافة
                  </button>
                </form>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};

interface ScoreboardViewProps {
  players: Player[];
  roundsPlayed: number;
  onResetScores: () => void;
  onBackToPlay: () => void;
}

export const ScoreboardView: React.FC<ScoreboardViewProps> = ({
  players,
  roundsPlayed,
  onResetScores,
  onBackToPlay,
}) => {
  const sorted = [...players].sort((a, b) => b.score - a.score);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-50">
            لوحة النقاط والترتيب
          </h1>
          <p className="text-sm text-slate-400 mt-1 tabular-nums">
            إجمالي الجولات المكتملة: {roundsPlayed}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResetScores}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-medium text-slate-200 bg-[#1B2840] hover:bg-[#233352] border border-white/10 rounded-xl transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-rose-400" />
            <span>تصفير النقاط</span>
          </button>
          <button
            type="button"
            onClick={onBackToPlay}
            className="px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors cursor-pointer"
          >
            رجوع للّعب
          </button>
        </div>
      </div>

      <section className="rounded-2xl border border-white/10 bg-[#131D31] p-5 sm:p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-xs text-slate-400">
                <th className="py-3 px-3 font-medium">الترتيب</th>
                <th className="py-3 px-3 font-medium">اللاعب</th>
                <th className="py-3 px-3 font-medium">فوز كمواطن</th>
                <th className="py-3 px-3 font-medium">فوز كجاسوس</th>
                <th className="py-3 px-3 font-medium text-left">النقاط</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-sm">
              {sorted.map((player, idx) => (
                <tr key={player.id} className="hover:bg-white/[0.02]">
                  <td className="py-3.5 px-3 font-bold text-amber-400 tabular-nums">
                    {idx === 0 && player.score > 0 ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Trophy className="w-4 h-4 text-amber-400" />
                        <span>١</span>
                      </span>
                    ) : (
                      idx + 1
                    )}
                  </td>
                  <td className="py-3.5 px-3 font-semibold text-slate-100">
                    {player.name}
                  </td>
                  <td className="py-3.5 px-3 text-slate-300 tabular-nums">
                    {player.winsAsCitizen}
                  </td>
                  <td className="py-3.5 px-3 text-slate-300 tabular-nums">
                    {player.winsAsSpy}
                  </td>
                  <td className="py-3.5 px-3 text-left font-mono-tabular font-bold text-amber-300 tabular-nums">
                    {player.score}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

interface RulesViewProps {
  onBackToPlay: () => void;
}

export const RulesView: React.FC<RulesViewProps> = ({ onBackToPlay }) => {
  const steps = [
    {
      icon: BookOpen,
      title: '١. توزيع البطاقات السرية',
      body: 'يمرر اللاعبون نفس الجهاز بالترتيب. كل لاعب يكشف بطاقته في السر ثم يخفيها قبل التمرير للي بعده. الجميع يعرفون الكلمة السرية ما عدا الجاسوس.',
    },
    {
      icon: Clock,
      title: '٢. الأسئلة والمراوغة',
      body: 'يبدأ اللاعب المختار بتوجيه سؤال غير مباشر لأي شخص آخر (مثلاً: بتروح هناك بالليل؟). الجاسوس يحاول يجاوب بإقناع ويلقط الكلمة من سياق الأسئلة.',
    },
    {
      icon: Vote,
      title: '٣. التصويت والاتهام',
      body: 'عند انتهاء الوقت أو اتفاق المجموعة، يبدأ التصويت لاختيار المشتبه به. لو تم اتهام شخص بريء، يفوز الجاسوس فوراً!',
    },
    {
      icon: UserX,
      title: '٤. الفرصة الأخيرة للجاسوس',
      body: 'إذا كشفت المجموعة الجاسوس الحقيقي، يأخذ الجاسوس فرصة واحدة لتخمين الكلمة السرية. لو خمنها صح يسرق الفوز (+٢ نقطة)، ولو أخطأ يفوز المواطنون (+١ نقطة لكل مواطن).',
    },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-50">
            طريقة لعب الجاسوس
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            قواعد بسيطة وسريعة لجولات مليانة ضحك وتحدي.
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToPlay}
          className="px-4 py-2.5 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors cursor-pointer"
        >
          ابدأ اللعب
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <section
              key={step.title}
              className="rounded-2xl border border-white/10 bg-[#131D31] p-5 sm:p-6 space-y-3"
            >
              <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/25 flex items-center justify-center text-amber-400">
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="font-display text-lg font-bold text-slate-50">
                {step.title}
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">{step.body}</p>
            </section>
          );
        })}
      </div>

      <section className="rounded-2xl border border-emerald-500/25 bg-[#102523] p-5 sm:p-6 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h3 className="font-display text-base font-bold text-slate-100">
            نصيحة ذهبية للمواطنين
          </h3>
          <p className="text-sm text-slate-300 leading-relaxed">
            لا تسأل سؤالاً واضحاً جداً يكشف الكلمة بسهولة، ولا سؤالاً غامضاً جداً يخلّي صحابك يشكّوا فيك أنت! التوازن هو سر الفوز.
          </p>
        </div>
      </section>
    </div>
  );
};
