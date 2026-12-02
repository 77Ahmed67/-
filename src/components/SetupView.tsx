import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Shuffle,
  Volume2,
  VolumeX,
  Eye,
  Check,
  Users,
  Clock,
  UserX,
  Play,
  BookOpen,
} from 'lucide-react';
import {
  Category,
  GameSettings,
  Player,
  SpyCountOption,
  VotingMode,
} from '../types/game';
import { ResilientImage } from './ResilientImage';
import { PWAInstallButton } from './PWAInstallButton';

interface SetupViewProps {
  players: Player[];
  categories: Category[];
  settings: GameSettings;
  onAddPlayer: (name: string) => void;
  onRemovePlayer: (id: string) => void;
  onRenamePlayer: (id: string, name: string) => void;
  onShufflePlayers: () => void;
  onUpdateSettings: (partial: Partial<GameSettings>) => void;
  onToggleCategory: (id: string) => void;
  onToggleRandomCategory: () => void;
  onStartRound: () => void;
  onOpenCategoriesTab: () => void;
}

export const SetupView: React.FC<SetupViewProps> = ({
  players,
  categories,
  settings,
  onAddPlayer,
  onRemovePlayer,
  onRenamePlayer,
  onShufflePlayers,
  onUpdateSettings,
  onToggleCategory,
  onToggleRandomCategory,
  onStartRound,
  onOpenCategoriesTab,
}) => {
  const [newPlayerName, setNewPlayerName] = useState('');
  const [previewCategory, setPreviewCategory] = useState<Category | null>(null);

  const selectedCategories = categories.filter((c) =>
    settings.selectedCategoryIds.includes(c.id)
  );
  const activePoolCategories = settings.randomCategory
    ? categories
    : selectedCategories;
  const totalSelectedWords = activePoolCategories.reduce(
    (sum, cat) => sum + cat.words.length,
    0
  );

  const canStart =
    players.length >= 3 &&
    activePoolCategories.length > 0 &&
    totalSelectedWords > 0;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPlayerName.trim();
    if (!trimmed || players.length >= 12) return;
    onAddPlayer(trimmed);
    setNewPlayerName('');
  };

  const spyOptions: { value: SpyCountOption; label: string; minPlayers: number }[] = [
    { value: 1, label: '١ جاسوس', minPlayers: 3 },
    { value: 2, label: '٢ جواسيس', minPlayers: 5 },
    { value: 3, label: '٣ جواسيس', minPlayers: 8 },
    { value: 'RANDOM', label: 'عشوائي', minPlayers: 4 },
  ];

  const durationOptions = [
    { value: 3, label: '٣ د' },
    { value: 5, label: '٥ د' },
    { value: 7, label: '٧ د' },
    { value: 10, label: '١٠ د' },
    { value: 0, label: 'مفتوح' },
  ];

  const votingOptions: { value: VotingMode; label: string }[] = [
    { value: 'GROUP', label: 'تصويت جماعي' },
    { value: 'SECRET', label: 'تصويت سري' },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#131D31]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
            <p className="text-xs sm:text-sm font-medium text-amber-400 mb-2">
              لعبة التجمّع والذكاء الاجتماعي · جهاز واحد للجميع
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-50 leading-tight mb-3">
              اكتشف الجاسوس قبل ما يسرق الكلمة
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl mb-6">
              كل اللاعبين يعرفون الكلمة السرية ما عدا الجاسوس. اسألوا بعض أسئلة ذكية من غير ما
              تكشفوا السر، واصطادوا الجاسوس بالتصويت قبل انتهاء الوقت.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onStartRound}
                disabled={!canStart}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-base font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 disabled:text-slate-400 rounded-xl transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>ابدأ الجولة الآن</span>
              </button>

              <PWAInstallButton />

              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-300 tabular-nums">
                <span>{players.length} لاعبين</span>
                <span aria-hidden="true">·</span>
                <span>
                  {settings.randomCategory
                    ? 'فئة عشوائية'
                    : `${selectedCategories.length} فئات مختارة`}
                </span>
                <span aria-hidden="true">·</span>
                <span>{totalSelectedWords} كلمة</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[210px] lg:min-h-full">
            <ResilientImage
              src="/src/assets/images/spy_tabletop_hero_1796204501637.jpg"
              alt="طاولة لعبة الجاسوس مع ملفات سرية وساعة جيب وبطاقات اللعب"
              className="w-full h-full object-cover lg:h-full"
              fallbackTitle="طاولة الجاسوس"
              fallbackClassName="w-full h-full min-h-[210px]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-l from-[#131D31] via-[#131D31]/30 to-transparent"
            />
          </div>
        </div>
      </section>

      {/* Main 2-Column Configuration Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Players & Rules Column */}
        <section className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#131D31] p-5 sm:p-6 space-y-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-50">
                اللاعبون والإعدادات
              </h2>
              <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                من ٣ إلى ١٢ لاعب · اضغط على الاسم للتعديل
              </p>
            </div>
            <button
              type="button"
              onClick={onShufflePlayers}
              title="ترتيب عشوائي للاعبين"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 bg-[#1B2840] hover:bg-[#233352] border border-white/10 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Shuffle className="w-3.5 h-3.5 text-amber-400" />
              <span>تبديل</span>
            </button>
          </div>

          {/* Add Player Form */}
          <form onSubmit={handleAdd} className="flex items-center gap-2">
            <input
              type="text"
              value={newPlayerName}
              onChange={(e) => setNewPlayerName(e.target.value)}
              placeholder="اكتب اسم لاعب جديد..."
              maxLength={20}
              className="flex-1 min-w-0 bg-[#0B1220] border border-white/10 focus:border-amber-400 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!newPlayerName.trim() || players.length >= 12}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 disabled:text-slate-400 rounded-xl transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة</span>
            </button>
          </form>

          {/* Players List */}
          <div className="space-y-2 max-h-[300px] overflow-y-auto pl-1">
            {players.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/15 bg-[#0B1220]/50 px-4 py-6 text-center text-xs sm:text-sm text-slate-400">
                لا يوجد لاعبون بعد — أضف أسماء ٣ لاعبين على الأقل للبدء.
              </div>
            ) : (
              players.map((player, idx) => (
                <div
                  key={player.id}
                  className="flex items-center gap-2 bg-[#0B1220]/70 border border-white/10 rounded-xl px-3 py-2"
                >
                  <span className="w-6 text-center text-xs font-semibold text-amber-400 tabular-nums shrink-0">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={player.name}
                    onChange={(e) => onRenamePlayer(player.id, e.target.value)}
                    maxLength={20}
                    aria-label={`اسم اللاعب ${idx + 1}`}
                    className="flex-1 min-w-0 bg-transparent text-sm font-medium text-slate-100 focus:outline-none focus:text-amber-300 py-1"
                  />
                  {player.score > 0 && (
                    <span className="text-xs text-slate-400 tabular-nums shrink-0">
                      {player.score} ن
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onRemovePlayer(player.id)}
                    aria-label={`حذف ${player.name}`}
                    className="p-2 text-slate-400 hover:text-rose-400 rounded-lg transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          <hr className="border-white/10" />

          {/* Round Rules Controls */}
          <div className="space-y-4">
            {/* Spy Count */}
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-300 mb-2">
                <span className="inline-flex items-center gap-1.5">
                  <UserX className="w-3.5 h-3.5 text-amber-400" />
                  عدد الجواسيس
                </span>
                <span className="text-slate-400">حسب عدد اللاعبين</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 p-1 bg-[#0B1220] rounded-xl border border-white/10">
                {spyOptions.map((opt) => {
                  const disabled = players.length < opt.minPlayers;
                  const active = settings.spyCount === opt.value;
                  return (
                    <button
                      key={String(opt.value)}
                      type="button"
                      disabled={disabled}
                      onClick={() => onUpdateSettings({ spyCount: opt.value })}
                      className={`py-2 px-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                        active
                          ? 'bg-amber-400 text-slate-950 font-semibold'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Timer Duration */}
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-300 mb-2">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  مدة النقاش
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5 p-1 bg-[#0B1220] rounded-xl border border-white/10">
                {durationOptions.map((opt) => {
                  const active = settings.durationMinutes === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        onUpdateSettings({ durationMinutes: opt.value })
                      }
                      className={`py-2 px-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                        active
                          ? 'bg-amber-400 text-slate-950 font-semibold'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Voting Mode */}
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-300 mb-2">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-amber-400" />
                  طريقة التصويت
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#0B1220] rounded-xl border border-white/10">
                {votingOptions.map((opt) => {
                  const active = settings.votingMode === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onUpdateSettings({ votingMode: opt.value })}
                      className={`py-2 px-3 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-amber-400 text-slate-950 font-semibold'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Clean Toggle Switches */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    showCategoryToSpy: !settings.showCategoryToSpy,
                  })
                }
                className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#0B1220]/70 border border-white/10 hover:border-white/20 transition-colors cursor-pointer text-right"
              >
                <div className="flex items-center gap-2.5">
                  <Eye className="w-4 h-4 text-amber-400 shrink-0" />
                  <div>
                    <p className="text-xs sm:text-sm font-medium text-slate-100">
                      إظهار اسم الفئة للجاسوس
                    </p>
                    <p className="text-xs text-slate-400">
                      يساعد الجاسوس في الاندماج والتخمين
                    </p>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold shrink-0 ${
                    settings.showCategoryToSpy
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-slate-700/60 text-slate-400'
                  }`}
                >
                  {settings.showCategoryToSpy ? 'مفعّل' : 'مخفي'}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({ soundEnabled: !settings.soundEnabled })
                }
                className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#0B1220]/70 border border-white/10 hover:border-white/20 transition-colors cursor-pointer text-right"
              >
                <div className="flex items-center gap-2.5">
                  {settings.soundEnabled ? (
                    <Volume2 className="w-4 h-4 text-amber-400 shrink-0" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                  <div>
                    <p className="text-xs sm:text-sm font-medium text-slate-100">
                      المؤثرات الصوتية
                    </p>
                    <p className="text-xs text-slate-400">
                      تنبيهات قلب البطاقة وانتهاء العدّاد
                    </p>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold shrink-0 ${
                    settings.soundEnabled
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-slate-700/60 text-slate-400'
                  }`}
                >
                  {settings.soundEnabled ? 'مفعّل' : 'صامت'}
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* Categories Selection Column */}
        <section className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#131D31] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-50">
                فئات الكلمات السرية
              </h2>
              <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                اختر فئة أو أكثر ليتم سحب الكلمة السرية منها عشوائياً
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenCategoriesTab}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-400/25 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة كلمات خاصة</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Random Category Card */}
            <div
              className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                settings.randomCategory
                  ? 'bg-[#19263F] border-amber-400/60'
                  : 'bg-[#0B1220]/60 border-white/10 hover:border-white/20'
              }`}
            >
              <button
                type="button"
                onClick={onToggleRandomCategory}
                className="w-full text-right cursor-pointer focus-visible:outline-none"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-bold text-amber-300 truncate">
                      عشوائي
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                      اختيار فئة عشوائية تلقائياً من كل الفئات في كل جولة
                    </p>
                  </div>
                  <span
                    className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                      settings.randomCategory
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-[#1B2840] text-transparent border border-white/10'
                    }`}
                  >
                    <Check className="w-4 h-4 stroke-[2.5]" />
                  </span>
                </div>
              </button>

              <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-white/10 text-xs text-slate-400">
                <span className="tabular-nums">
                  {categories.length} فئات متاحة
                </span>
                <span className="inline-flex items-center gap-1 text-amber-300/90">
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>تلقائي</span>
                </span>
              </div>
            </div>

            {categories.map((cat) => {
              const isSelected =
                !settings.randomCategory &&
                settings.selectedCategoryIds.includes(cat.id);
              return (
                <div
                  key={cat.id}
                  className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                    isSelected
                      ? 'bg-[#19263F] border-amber-400/60'
                      : 'bg-[#0B1220]/60 border-white/10 hover:border-white/20'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onToggleCategory(cat.id)}
                    className="w-full text-right cursor-pointer focus-visible:outline-none"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-display text-base font-bold text-slate-100 truncate">
                          {cat.name}
                        </h3>
                        <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                          {cat.description}
                        </p>
                      </div>
                      <span
                        className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-[#1B2840] text-transparent border border-white/10'
                        }`}
                      >
                        <Check className="w-4 h-4 stroke-[2.5]" />
                      </span>
                    </div>
                  </button>

                  <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-white/10 text-xs text-slate-400">
                    <span className="tabular-nums">
                      {cat.words.length} كلمة {cat.isCustom ? '· مخصصة' : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPreviewCategory(cat)}
                      className="inline-flex items-center gap-1 text-slate-300 hover:text-amber-300 transition-colors cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>معاينة</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {!canStart && (
            <p className="text-sm text-rose-400 font-medium">
              تأكد من وجود ٣ لاعبين على الأقل واختيار فئة واحدة تحتوي على كلمات لبدء الجولة.
            </p>
          )}
        </section>
      </div>

      {/* Category Preview Modal */}
      {previewCategory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setPreviewCategory(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#131D31] p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-xl font-bold text-slate-50">
                  {previewCategory.name}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                  {previewCategory.words.length} كلمة متاحة في هذه الفئة
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewCategory(null)}
                className="px-3 py-1.5 text-xs font-medium text-slate-200 bg-[#1B2840] hover:bg-[#243554] rounded-lg cursor-pointer"
              >
                إغلاق
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[300px] overflow-y-auto">
              {previewCategory.words.map((word) => (
                <div
                  key={word}
                  className="px-3 py-2 rounded-lg bg-[#0B1220] border border-white/10 text-xs sm:text-sm text-slate-200 text-center"
                >
                  {word}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
