import { useState, type FormEvent } from 'react';
import {
  BellRing,
  Bookmark,
  Clock,
  Flame,
  Plus,
  RotateCw,
  Trash2,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { usePlatformData } from '../data/platformStore';
import { formatNumber } from '../lib/format';
import { cn } from '../lib/cn';
import { GlassCard } from '../components/ui/GlassCard';
import { GlassButton } from '../components/ui/GlassButton';
import { Badge } from '../components/ui/Badge';
import { Tabs } from '../components/ui/Tabs';
import { StudyTimerWidget } from '../components/tools/StudyTimerWidget';
import { useToast } from '../components/ui/Toast';

type ToolsTab = 'timer' | 'routine' | 'flashcards' | 'vocab' | 'reminders';

export function ToolsPage() {
  const { lang } = useLanguage();
  const { showToast } = useToast();
  const {
    subjects,
    streak,
    routineBlocks,
    addRoutineBlock,
    deleteRoutineBlock,
    flashcards,
    addFlashcard,
    rateFlashcard,
    deleteFlashcard,
    vocabItems,
    addVocab,
    toggleVocabBookmark,
    deleteVocab,
    reminder,
    updateReminder,
  } = usePlatformData();

  const [tab, setTab] = useState<ToolsTab>('timer');

  // Routine form
  const [startTime, setStartTime] = useState('07:00');
  const [endTime, setEndTime] = useState('08:30');
  const [routineLabel, setRoutineLabel] = useState('');
  const [routineSubjectId, setRoutineSubjectId] = useState('');

  // Flashcard state
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [frontDraft, setFrontDraft] = useState('');
  const [backDraft, setBackDraft] = useState('');

  // Vocab state
  const [vocabLang, setVocabLang] = useState<'en' | 'bn'>('en');
  const [wordDraft, setWordDraft] = useState('');
  const [meaningDraft, setMeaningDraft] = useState('');
  const [synonymDraft, setSynonymDraft] = useState('');
  const [exampleDraft, setExampleDraft] = useState('');

  function submitRoutine(e: FormEvent) {
    e.preventDefault();
    if (!routineLabel.trim()) {
      showToast(lang === 'bn' ? 'অধ্যয়ন ব্লকের নাম লিখুন।' : 'Enter a routine block label.', 'error');
      return;
    }
    if (startTime >= endTime) {
      showToast(lang === 'bn' ? 'শেষ সময় অবশ্যই শুরুর সময়ের পরে হতে হবে।' : 'End time must be after start time.', 'error');
      return;
    }
    addRoutineBlock({
      startTime,
      endTime,
      label: routineLabel.trim(),
      subjectId: routineSubjectId || null,
    });
    setRoutineLabel('');
    showToast(lang === 'bn' ? 'রুটিন ব্লক যোগ হয়েছে।' : 'Routine block added.', 'success');
  }

  function submitFlashcard(e: FormEvent) {
    e.preventDefault();
    if (!frontDraft.trim() || !backDraft.trim()) {
      showToast(lang === 'bn' ? 'প্রশ্ন ও উত্তর উভয় দিক পূরণ করুন।' : 'Fill both front and back of the card.', 'error');
      return;
    }
    addFlashcard({
      front: frontDraft.trim(),
      back: backDraft.trim(),
      subjectId: null,
    });
    setFrontDraft('');
    setBackDraft('');
    setCardIdx(0);
    setFlipped(false);
    showToast(lang === 'bn' ? 'নতুন ফ্ল্যাশকার্ড যোগ হয়েছে।' : 'Flashcard created.', 'success');
  }

  function submitVocab(e: FormEvent) {
    e.preventDefault();
    if (!wordDraft.trim() || !meaningDraft.trim()) {
      showToast(lang === 'bn' ? 'শব্দ ও অর্থ উভয়টি লিখুন।' : 'Enter both word and meaning.', 'error');
      return;
    }
    addVocab({
      language: vocabLang,
      word: wordDraft.trim(),
      meaning: meaningDraft.trim(),
      synonym: synonymDraft.trim(),
      example: exampleDraft.trim(),
    });
    setWordDraft('');
    setMeaningDraft('');
    setSynonymDraft('');
    setExampleDraft('');
    showToast(lang === 'bn' ? 'শব্দভান্ডারে যোগ হয়েছে।' : 'Added to vocabulary.', 'success');
  }

  async function toggleReminder() {
    if (!reminder.enabled && typeof Notification !== 'undefined') {
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') {
        showToast(
          lang === 'bn' ? 'নোটিফিকেশন অনুমতি পাওয়া যায়নি।' : 'Notification permission denied.',
          'error',
        );
        return;
      }
    }
    updateReminder({ enabled: !reminder.enabled });
    showToast(
      !reminder.enabled
        ? lang === 'bn' ? 'দৈনিক রিমাইন্ডার চালু হয়েছে।' : 'Daily reminder enabled.'
        : lang === 'bn' ? 'দৈনিক রিমাইন্ডার বন্ধ হয়েছে।' : 'Daily reminder disabled.',
      'info',
    );
  }

  const activeCard = flashcards[cardIdx % Math.max(1, flashcards.length)] ?? null;

  return (
    <div className="space-y-5 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-bold text-heading sm:text-3xl">
          {lang === 'bn' ? 'প্রস্তুতি সহায়ক টুলস' : 'Study Tools'}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          {lang === 'bn'
            ? 'দৈনিক রুটিন, ফ্ল্যাশকার্ড, ভোকাবুলারি বিল্ডার, স্ট্রিক ও রিমাইন্ডার।'
            : 'Daily routine planner, flashcards, vocabulary builder, streaks, and reminders.'}
        </p>
      </div>

      <div className="no-scrollbar overflow-x-auto pb-1">
        <Tabs
          ariaLabel={lang === 'bn' ? 'টুলস ট্যাব' : 'Study tools'}
          value={tab}
          onChange={setTab}
          items={[
            { id: 'timer', label: lang === 'bn' ? 'ফোকাস টাইমার' : 'Focus Timer' },
            { id: 'routine', label: lang === 'bn' ? 'দৈনিক রুটিন' : 'Routine' },
            { id: 'flashcards', label: lang === 'bn' ? 'ফ্ল্যাশকার্ড' : 'Flashcards' },
            { id: 'vocab', label: lang === 'bn' ? 'শব্দভান্ডার' : 'Vocabulary' },
            { id: 'reminders', label: lang === 'bn' ? 'স্ট্রিক ও রিমাইন্ডার' : 'Reminders' },
          ]}
        />
      </div>

      {tab === 'timer' ? <StudyTimerWidget /> : null}

      {tab === 'routine' ? (
        <div className="space-y-4">
          <GlassCard>
            <form onSubmit={submitRoutine} className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              <input
                id="routine-start-time"
                name="startTime"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                aria-label={lang === 'bn' ? 'শুরুর সময়' : 'Start time'}
                style={{ backgroundColor: 'var(--glass-input-bg)' }}
                className="min-h-10 rounded-xl border border-line px-3 text-sm text-ink sm:col-span-2"
              />
              <input
                id="routine-end-time"
                name="endTime"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                aria-label={lang === 'bn' ? 'শেষ সময়' : 'End time'}
                style={{ backgroundColor: 'var(--glass-input-bg)' }}
                className="min-h-10 rounded-xl border border-line px-3 text-sm text-ink sm:col-span-2"
              />
              <input
                id="routine-label"
                name="routineLabel"
                type="text"
                value={routineLabel}
                onChange={(e) => setRoutineLabel(e.target.value)}
                placeholder={lang === 'bn' ? 'অধ্যয়ন ব্লকের নাম...' : 'Study block label...'}
                style={{ backgroundColor: 'var(--glass-input-bg)' }}
                className="min-h-10 rounded-xl border border-line px-3 text-sm text-ink sm:col-span-4"
              />
              <select
                id="routine-subject"
                name="routineSubject"
                value={routineSubjectId}
                onChange={(e) => setRoutineSubjectId(e.target.value)}
                aria-label={lang === 'bn' ? 'বিষয়' : 'Subject'}
                style={{ backgroundColor: 'var(--glass-input-bg)' }}
                className="min-h-10 rounded-xl border border-line px-2 text-xs text-ink sm:col-span-2"
              >
                <option value="">{lang === 'bn' ? 'বিষয় (ঐচ্ছিক)' : 'Subject'}</option>
                {subjects
                  .filter((s) => s.stageId === 'preliminary')
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {lang === 'bn' ? s.nameBn : s.nameEn}
                    </option>
                  ))}
              </select>
              <GlassButton type="submit" size="sm" leftIcon={<Plus className="h-4 w-4" />} className="sm:col-span-2">
                {lang === 'bn' ? 'যোগ করুন' : 'Add'}
              </GlassButton>
            </form>
          </GlassCard>

          <div className="space-y-2.5">
            {routineBlocks.length === 0 ? (
              <GlassCard variant="reading" padding="sm">
                <p className="text-sm text-ink-muted">
                  {lang === 'bn'
                    ? 'এখনো কোনো রুটিন ব্লক যোগ করা হয়নি। উপরের ফর্ম থেকে আপনার দৈনিক পড়ার সময়সূচি তৈরি করুন।'
                    : 'No routine blocks yet. Add your daily study blocks using the form above.'}
                </p>
              </GlassCard>
            ) : null}
            {routineBlocks.map((block) => (
              <GlassCard key={block.id} variant="compact" padding="sm" className="flex items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <Badge variant="accent">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {block.startTime} – {block.endTime}
                  </Badge>
                  <span className="text-sm font-semibold text-ink">{block.label}</span>
                </div>
                <button
                  type="button"
                  aria-label={lang === 'bn' ? 'মুছুন' : 'Delete'}
                  onClick={() => deleteRoutineBlock(block.id)}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-ink-muted hover:bg-danger-bg hover:text-danger"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </GlassCard>
            ))}
          </div>
        </div>
      ) : null}

      {tab === 'flashcards' ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <GlassCard variant="reading" padding="lg" className="flex flex-col items-center justify-between gap-5 text-center lg:col-span-7">
            {activeCard ? (
              <>
                <div className="flex w-full items-center justify-between">
                  <Badge variant="accent">
                    {formatNumber((cardIdx % flashcards.length) + 1, lang)} /{' '}
                    {formatNumber(flashcards.length, lang)}
                  </Badge>
                  <button
                    type="button"
                    aria-label={lang === 'bn' ? 'ফ্ল্যাশকার্ড মুছুন' : 'Delete flashcard'}
                    onClick={() => {
                      deleteFlashcard(activeCard.id);
                      setFlipped(false);
                    }}
                    className="cursor-pointer rounded-full p-1.5 text-ink-muted hover:bg-danger-bg hover:text-danger"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  className="flex min-h-48 w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-brand-accent-soft/35 p-6 transition-transform active:scale-[0.99]"
                >
                  <Badge variant="soft">
                    {flipped
                      ? lang === 'bn' ? 'উত্তর' : 'Answer'
                      : lang === 'bn' ? 'প্রশ্ন (ক্লিক করে উল্টান)' : 'Prompt (click to flip)'}
                  </Badge>
                  <p className="text-xl font-bold text-heading">
                    {flipped ? activeCard.back : activeCard.front}
                  </p>
                  <RotateCw className="h-4 w-4 text-[#A65F70]" aria-hidden="true" />
                </button>

                <div className="flex flex-wrap justify-center gap-2">
                  {(['again', 'good', 'easy'] as const).map((level) => (
                    <GlassButton
                      key={level}
                      variant={level === 'again' ? 'secondary' : level === 'good' ? 'primary' : 'accent'}
                      size="sm"
                      onClick={() => {
                        rateFlashcard(activeCard.id, level);
                        setFlipped(false);
                        setCardIdx((i) => i + 1);
                      }}
                    >
                      {level === 'again'
                        ? lang === 'bn' ? 'আবার পড়বো' : 'Again'
                        : level === 'good'
                          ? lang === 'bn' ? 'মনে আছে (৩ দিন)' : 'Good (3d)'
                          : lang === 'bn' ? 'সহজ (৭ দিন)' : 'Easy (7d)'}
                    </GlassButton>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-sm text-ink-muted">
                {lang === 'bn' ? 'এখনো কোনো ফ্ল্যাশকার্ড নেই।' : 'No flashcards yet.'}
              </p>
            )}
          </GlassCard>

          <GlassCard className="space-y-3 lg:col-span-5">
            <h2 className="text-base font-bold text-heading">
              {lang === 'bn' ? 'নতুন ফ্ল্যাশকার্ড তৈরি করুন' : 'Create Flashcard'}
            </h2>
            <form onSubmit={submitFlashcard} className="space-y-3">
              <textarea
                id="flashcard-front"
                name="flashcardFront"
                rows={2}
                value={frontDraft}
                onChange={(e) => setFrontDraft(e.target.value)}
                placeholder={lang === 'bn' ? 'সম্মুখ দিক (প্রশ্ন/শব্দ)...' : 'Front (prompt/term)...'}
                style={{ backgroundColor: 'var(--glass-input-bg)' }}
                className="w-full rounded-xl border border-line p-3 text-sm text-ink"
              />
              <textarea
                id="flashcard-back"
                name="flashcardBack"
                rows={2}
                value={backDraft}
                onChange={(e) => setBackDraft(e.target.value)}
                placeholder={lang === 'bn' ? 'পিছনের দিক (উত্তর/ব্যাখ্যা)...' : 'Back (answer/note)...'}
                style={{ backgroundColor: 'var(--glass-input-bg)' }}
                className="w-full rounded-xl border border-line p-3 text-sm text-ink"
              />
              <GlassButton type="submit" fullWidth leftIcon={<Plus className="h-4 w-4" />}>
                {lang === 'bn' ? 'কার্ড যোগ করুন' : 'Add Card'}
              </GlassButton>
            </form>
          </GlassCard>
        </div>
      ) : null}

      {tab === 'vocab' ? (
        <div className="space-y-4">
          <GlassCard>
            <form onSubmit={submitVocab} className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
              <select
                id="vocab-lang"
                name="vocabLang"
                value={vocabLang}
                onChange={(e) => setVocabLang(e.target.value as 'en' | 'bn')}
                aria-label={lang === 'bn' ? 'ভাষা' : 'Language'}
                style={{ backgroundColor: 'var(--glass-input-bg)' }}
                className="min-h-10 rounded-xl border border-line px-2 text-xs text-ink sm:col-span-2"
              >
                <option value="en">English</option>
                <option value="bn">বাংলা</option>
              </select>
              <input
                id="vocab-word"
                name="vocabWord"
                type="text"
                value={wordDraft}
                onChange={(e) => setWordDraft(e.target.value)}
                placeholder={lang === 'bn' ? 'শব্দ' : 'Word'}
                style={{ backgroundColor: 'var(--glass-input-bg)' }}
                className="min-h-10 rounded-xl border border-line px-3 text-sm text-ink sm:col-span-2"
              />
              <input
                id="vocab-meaning"
                name="vocabMeaning"
                type="text"
                value={meaningDraft}
                onChange={(e) => setMeaningDraft(e.target.value)}
                placeholder={lang === 'bn' ? 'অর্থ' : 'Meaning'}
                style={{ backgroundColor: 'var(--glass-input-bg)' }}
                className="min-h-10 rounded-xl border border-line px-3 text-sm text-ink sm:col-span-3"
              />
              <input
                id="vocab-synonym"
                name="vocabSynonym"
                type="text"
                value={synonymDraft}
                onChange={(e) => setSynonymDraft(e.target.value)}
                placeholder={lang === 'bn' ? 'সমার্থক শব্দ' : 'Synonyms'}
                style={{ backgroundColor: 'var(--glass-input-bg)' }}
                className="min-h-10 rounded-xl border border-line px-3 text-sm text-ink sm:col-span-2"
              />
              <input
                id="vocab-example"
                name="vocabExample"
                type="text"
                value={exampleDraft}
                onChange={(e) => setExampleDraft(e.target.value)}
                placeholder={lang === 'bn' ? 'বাক্যে ব্যবহার' : 'Example'}
                style={{ backgroundColor: 'var(--glass-input-bg)' }}
                className="min-h-10 rounded-xl border border-line px-3 text-sm text-ink sm:col-span-2"
              />
              <GlassButton type="submit" size="sm" className="sm:col-span-1">
                +
              </GlassButton>
            </form>
          </GlassCard>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {vocabItems.map((item) => (
              <GlassCard key={item.id} variant="reading" padding="sm" className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="accent">{item.language === 'bn' ? 'বাংলা' : 'EN'}</Badge>
                    <h3 className="text-base font-bold text-heading">{item.word}</h3>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={lang === 'bn' ? 'শব্দ সংরক্ষণ করুন' : 'Bookmark word'}
                      onClick={() => toggleVocabBookmark(item.id)}
                      className="cursor-pointer rounded-full p-1 text-ink-muted hover:text-[#A65F70]"
                    >
                      <Bookmark className={cn('h-4 w-4', item.isBookmarked && 'fill-[#A65F70] text-[#A65F70]')} />
                    </button>
                    <button
                      type="button"
                      aria-label={lang === 'bn' ? 'শব্দ মুছুন' : 'Delete word'}
                      onClick={() => deleteVocab(item.id)}
                      className="cursor-pointer rounded-full p-1 text-ink-muted hover:text-danger"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <p className="text-sm font-medium text-ink">{item.meaning}</p>
                {item.synonym ? (
                  <p className="text-xs text-ink-muted">
                    {lang === 'bn' ? 'সমার্থক:' : 'Synonyms:'} {item.synonym}
                  </p>
                ) : null}
                {item.example ? (
                  <p className="text-xs italic text-ink-muted">“{item.example}”</p>
                ) : null}
              </GlassCard>
            ))}
          </div>
        </div>
      ) : null}

      {tab === 'reminders' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <GlassCard variant="tinted" className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#DDAEAD]">
                <Flame className="h-5 w-5" aria-hidden="true" />
                <h2 className="text-base font-bold">
                  {lang === 'bn' ? 'ধারাবাহিকতা (Streak)' : 'Study Streak'}
                </h2>
              </div>
            </div>
            <p className="text-4xl font-bold text-white tabular-nums">
              {formatNumber(streak.currentStreak, lang)}{' '}
              <span className="text-base font-medium text-[#DDAEAD]">
                {lang === 'bn' ? 'দিন' : 'days'}
              </span>
            </p>
            <p className="text-xs text-[#F7EEE5]/85">
              {lang === 'bn' ? 'সর্বোচ্চ স্ট্রিক' : 'Longest streak'}:{' '}
              {formatNumber(streak.longestStreak, lang)} {lang === 'bn' ? 'দিন' : 'days'}
            </p>
          </GlassCard>

          <GlassCard className="space-y-4">
            <div className="flex items-center gap-2 text-heading">
              <BellRing className="h-5 w-5 text-[#A65F70]" aria-hidden="true" />
              <h2 className="text-base font-bold">
                {lang === 'bn' ? 'দৈনিক পড়ার রিমাইন্ডার' : 'Daily Study Reminder'}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <input
                id="reminder-time"
                name="reminderTime"
                type="time"
                value={reminder.time}
                onChange={(e) => updateReminder({ time: e.target.value })}
                aria-label={lang === 'bn' ? 'রিমাইন্ডার সময়' : 'Reminder time'}
                style={{ backgroundColor: 'var(--glass-input-bg)' }}
                className="min-h-10 rounded-xl border border-line px-3 text-sm text-ink"
              />
              <GlassButton
                variant={reminder.enabled ? 'secondary' : 'primary'}
                size="sm"
                onClick={() => void toggleReminder()}
              >
                {reminder.enabled
                  ? lang === 'bn' ? 'রিমাইন্ডার বন্ধ করুন' : 'Disable'
                  : lang === 'bn' ? 'রিমাইন্ডার চালু করুন' : 'Enable'}
              </GlassButton>
            </div>
            <p className="text-xs text-ink-muted">
              {lang === 'bn'
                ? 'ব্রাউজার নোটিফিকেশন অনুমতির মাধ্যমে দৈনিক পড়ার সময় মনে করিয়ে দেওয়া হবে (ক্যাপাসিটর APK-এ লোকাল নোটিফিকেশন প্লাগইন যুক্ত করা যাবে)।'
                : 'Uses browser Notification API permission for daily reminders.'}
            </p>
          </GlassCard>
        </div>
      ) : null}
    </div>
  );
}
