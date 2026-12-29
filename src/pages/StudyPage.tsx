import { useSearchParams } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { GuidelineSection } from '../components/study/GuidelineSection';
import { SyllabusSection } from '../components/study/SyllabusSection';
import { MaterialsSection } from '../components/study/MaterialsSection';
import { QuestionBankSection } from '../components/study/QuestionBankSection';
import { CurrentAffairsSection } from '../components/study/CurrentAffairsSection';
import { Tabs } from '../components/ui/Tabs';

type StudyTab = 'guideline' | 'syllabus' | 'materials' | 'questions' | 'current';

export function StudyPage() {
  const { lang } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab');
  const activeTab: StudyTab =
    rawTab === 'guideline' ||
    rawTab === 'syllabus' ||
    rawTab === 'materials' ||
    rawTab === 'questions' ||
    rawTab === 'current'
      ? rawTab
      : 'syllabus';

  function handleTabChange(next: StudyTab) {
    setSearchParams({ tab: next }, { replace: true });
  }

  return (
    <div className="space-y-5 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-bold text-heading sm:text-3xl">
          {lang === 'bn' ? 'পড়াশোনা ও প্রস্তুতি কেন্দ্র' : 'Study & Preparation Hub'}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          {lang === 'bn'
            ? 'গাইডলাইন, সিলেবাস ট্রি, নোট, PDF রিডার, প্রশ্নব্যাংক ও সাম্প্রতিক আপডেট।'
            : 'Guideline, syllabus tree, notes, PDF reader, question bank, and current affairs.'}
        </p>
      </div>

      <div className="no-scrollbar overflow-x-auto pb-1">
        <Tabs
          ariaLabel={lang === 'bn' ? 'পড়াশোনা বিভাগ' : 'Study sections'}
          value={activeTab}
          onChange={handleTabChange}
          items={[
            { id: 'syllabus', label: lang === 'bn' ? 'সিলেবাস' : 'Syllabus' },
            { id: 'materials', label: lang === 'bn' ? 'নোট ও PDF' : 'Notes & PDF' },
            { id: 'questions', label: lang === 'bn' ? 'প্রশ্নব্যাংক' : 'Q-Bank' },
            { id: 'guideline', label: lang === 'bn' ? 'গাইডলাইন' : 'Guideline' },
            { id: 'current', label: lang === 'bn' ? 'সাম্প্রতিক' : 'Current Affairs' },
          ]}
        />
      </div>

      {activeTab === 'guideline' ? <GuidelineSection /> : null}
      {activeTab === 'syllabus' ? <SyllabusSection /> : null}
      {activeTab === 'materials' ? <MaterialsSection /> : null}
      {activeTab === 'questions' ? <QuestionBankSection /> : null}
      {activeTab === 'current' ? <CurrentAffairsSection /> : null}
    </div>
  );
}
